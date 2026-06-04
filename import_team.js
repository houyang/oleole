'use strict';

/**
 * Module dependencies.
 */
var config = require('./config/config'),
    Promise = require('promise'),
    i18n = require('i18n'),
    db = require('./config/lib/mongoose'),
    path = require('path'),
    Promise = require('promise'),
    Papa = require('papaparse'),
    fs = require('fs'),
    mailer = require(path.resolve('./modules/core/server/services/mailer')),
    crypto = require('crypto'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Location = mongoose.model('Location'),
    Oplayer = mongoose.model('Oplayer'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
    createInputFilter = require('./modules/users/server/inputfilter/create-inputfilter'),
    Oteam = mongoose.model('Oteam');

var execQuery = function (query) {
  return new Promise(function (resolve, reject) {
    query.exec(function (err, result) {
      if (err)
        return reject(err);
      return resolve(result);
    });
  });
};


var save = function (obj) {
  return new Promise(function (resolve, reject) {
    obj.save(function (err) {//console.log(err);
      if (err)
        return reject(err);
      resolve(obj);
    });
  });
};

var createNewUser = function (user) {
  console.log('createNewUser ' + user.email);
  var mailPassword = function (user, password) {
    mailer.send(
        'Welcome',
        path.resolve('modules/users/server/templates/bulkadd-newuser-password-email.server.view.html'),
        {
          user: user,
          url: config.app.site + '/email-verification/confirm/' + user.emailVerificationToken,
          language: user.language,
          password: password
        },
        user.email,
        {dualLang: false, language: user.language}
    ).catch(
        console.log.bind(console)
        );
  };

  var generateRandomString = function (length) {
    return new Promise(function (resolve, reject) {
      crypto.randomBytes(length, function (err, buffer) {
        if (err)
          return reject(err);
        resolve(buffer.toString('hex').slice(0, length));
      });
    });
  };


  var saveUser = function (user) {
    console.log('saveUser ' + user.email);
    return new Promise(function (resolve, reject) {
      user = new User(createInputFilter.filter(user));
      user.provider = 'local';
      user.roles = ['user', 'player'];
      if (user.defaultRole && (user.roles.indexOf(user.defaultRole) === -1))
        user.roles.push(user.defaultRole);
      user.save(function (err) {
        console.log(err);
        if (err)
          return reject(err);
        resolve(user);
      });
    });
  };



  return Promise.all([generateRandomString(8), generateRandomString(20)])
      .then(function (res) {
        // user.password = 'Temp12345'; //res[0];
        user.emailVerificationToken = res[1];
        user.verificationTokenExpiry = Date.now() + 10 * 86400000; // 1 day

        // mail password to the user in the background
        //  mailPassword(user, res[0]);

        return saveUser(user);
      });
};
var createOTeam = function (oteam, otournamentId, odivisionId) {
  console.log('createOTeam ' + oteam.name);
  oteam = new Oteam(oteam);

  var saveAddress = function () {


    oteam.address = new Location({country: 'USA', owner: 'oteam'});

    return Promise.resolve(oteam.address.save());
  };
  if (!oteam.managers) {
    oteam.managers = [];
  }
  saveAddress()
      .then(function () {
        return oteam.save().then(function (oteam) {
          if (otournamentId) {
            //add team to tournament
            var otournamentTeam = new OtournamentTeam({
              team: oteam._id,
              division: odivisionId,
              tournament: otournamentId,
              status: tournamentTeamCons.TEAM_STATUS_APPLIED,
              managers: oteam.managers,
              captains: oteam.captains
            });
            console.log('save tournament team ' + otournamentTeam.team);
            otournamentTeam.save(function (err) {
              console.log(err);
            });
          }
        });
      });

};


var parseFile = function (file) {
  var result = Papa.parse(fs.readFileSync(file).toString());
  if (!result.errors.length)
    return result.data.splice(1);

  throw new Error(result.errors[0]);
};


i18n.configure({
  locales: ['en', 'zh'],
  updateFiles: false,
  directory: './modules/core/server/languages'
});

parseFile('data/teams.csv').forEach(function (row) {
  console.log(row);
  var user = {email: row[2], username: row[3], displayName: row[4], defaultRole: 'manager'};
  user.language = 'en';
  user.provider = 'local';
  user.password = row[5];

  createNewUser(user).then(function (user) {
    var otournamentId = null;
    var odivisionId = null;
    if (row.length > 6) {
      otournamentId = row[6];
      odivisionId = row[7];
    }
    var oplayer = new Oplayer({user: user});
    oplayer.save(function (err) {
      if (err)
        console.log(err);
    });

    var oteam = {
      name: row[0],
      shortName: row[1],
      captains: [user],
      managers: [user],
      updatedBy: user,
      createdBy: user
    };
    return createOTeam(oteam, otournamentId, odivisionId);
  }).catch(function (err) {
    console.log(err.stack)
  });
});
