'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
  path = require('path'),
  async = require('async'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  mongoose = require('mongoose'),
  ObjectId = mongoose.Types.ObjectId,
  User = mongoose.model('User'),
  Location = mongoose.model('Location'),
  Oclub = mongoose.model('Oclub'),
  Oteam = mongoose.model('Oteam'),
  Otmember = mongoose.model('Otmember'),
  Ocmember = mongoose.model('Ocmember'),
  Promise = require('promise'),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')), 
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  inputfilter = require('../inputfilter/oclub.inputfilter'),
  dependentsFinder = require(path.resolve('./modules/core/server/services/dependents-finder.service')),
  populateOpts = {
    paths: 'managers sponsors location createdBy',
    options: {
      populate: {
        'managers': {select: userCons.USER_SELECT_FIELDS},
        'sponsors': {select: sponsorCons.SPONSOR_SELECT_FIELDS},
        'location': {select: 'country state city district streetAddress zipcode' },
        'createdBy': {select: userCons.USER_SELECT_FIELDS}
      }
    }
  },
  validator = require('validator'),
  Promise = require('promise');
  

var find = function(q, req, res, next, cb) {
  Oclub.findOne(q)
     .populate(populateOpts.paths)
    .exec()
    .then(function (oclub) {
      if (!oclub) {
        res.status(404).sendMessage('not_found');
        if (cb) cb();
        return;
      }

      req.oclub = oclub;

      next();
    }, next);
};

exports.findById = [
  middlewares.validateObjectId(),
  function (req, res, next, id) {
    find({_id: id}, req, res, next);
  }
];


exports.oclubByID = function(req, res, next, id) {
  find({_id: id}, req, res, next);
};


exports.oclubByCode = function(req, res, next, code) {
  find({code: code}, req, res, next);
};

exports.findByTeam = function(req, res, next) {
  if (!req.oteam.oclub) {
    return res.status(404).sendMessage('not_found'); 
  }
  find({_id: req.oteam.oclub._id || req.oteam.oclub}, req, res, next, function() {
    req.oteam.remove();
  });
};

exports.read = function (req, res) {
  return res.status(200).send(req.oclub);
};

exports.create = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_MANAGER),
  function (req, res, next) {
    var oclub = new Oclub(inputfilter.filter(req.body));
    oclub.createdBy = req.user;
    if (!oclub.code) {
      oclub.code = oclub.name.trim().split(' ').join('_');
    }
    Oclub.findUniqueCode(oclub.code, null, function(err, availableCode){
      if(err) return next(err);
      console.log(availableCode);
      oclub.code = availableCode;
    
      var saveLocation = function () {
        if (!req.body.location)
          return Promise.resolve();

        oclub.location = new Location(req.body.location);
        oclub.location.owner = 'oclub';

        return Promise.resolve(oclub.location.save());
      };

      oclub.managers.push(req.user._id);

      saveLocation()
        .then(function () {
          return oclub.save();
        }).then(function () {
        res.status(201).send(oclub);
        ProfileEvents.actionPerformed('oclub', 'created', oclub, req.user);
      }).catch(next);
    });
  }
];

function addTeamMembersToClubMembers(oclub, teams) {
  Otmember.find().where('team').in(teams).then(function(otmembers) {
    //create oclub members from otmembers
    var otmemberUsers = otmembers.map(function(otmember) {
      return otmember.user;
    });
    var existingClubMembers = Ocmember.find().where('user').in(otmemberUsers);
    return Promise.all([otmembers, existingClubMembers]);
  }).then(function(results) {
    var otmembers = results[0];
    var existingClubMembers = results[1].map(function(existingClubMember) {
      return String(existingClubMember.user);
    });

    //filter only the required new members for the club
    var newClubMembers = otmembers.filter(function(otmember) {
      var memberExistsInClub = existingClubMembers.indexOf(String(otmember.user));
      if(memberExistsInClub !== -1) {
        return false;
      }
      return true;
    });

    var ocmembers = newClubMembers.map(function(otmember) {
      var member = new Ocmember({
        user: otmember.user,
        club: oclub,
        player: otmember.user,
        addedBy: otmember.addedBy,
        status: otmember.status,
        joinDate: Date.now()
      });
      return member.save();
    });
    return Promise.all(ocmembers);
  }).then(function(ocmembers) {
    console.log(ocmembers.length + ' members added from team to the club member');
    ProfileEvents.actionPerformed('oclub', 'membersAdded', oclub, ocmembers);
  }).catch(console.log.bind(console));
}

exports.addTeamsToClub = function(req, res, next) {
  var oclub = req.oclub;
  var teams = req.body.teams;

  if(!teams.length) {
    res.status(400).sendValidationMessage('no_teams');
  }

  var teamIds = teams.map(function(team) {
    return new ObjectId(team);
  });

  var conditions = { _id: { $in: teamIds }, club: {$exists: false}},
      update = { $set: { club: oclub._id }},
      options = { multi: true };

  Oteam.update(conditions, update, options, function(err, results) {
    if(err) return next(err);
    res.status(201).send(oclub);
    ProfileEvents.actionPerformed('oclub', 'teamsAdded', req.oclub, teams);
  });
  addTeamMembersToClubMembers(oclub, teamIds);
};


exports.removeTeamFromClub = function(req, res, next) {
  var oclub = req.oclub;
  var team = req.body.team;

  if(!team) {
    res.status(400).sendValidationMessage('no_team');
  }

  var conditions = { _id: new ObjectId(team) , club: {$exists: true}},
      update = { $unset: { club: 1 }},
      options = { multi: false};

  Oteam.update(conditions, update, options, function(err, results) {
    if(err) return next(err);
    res.status(201).send(oclub);
    ProfileEvents.actionPerformed('oclub', 'teamRemoved', req.oclub, team);
  });
};

exports.update = function (req, res, next) {
  var oclub = _.extend(req.oclub, inputfilter.filter(req.body));
  oclub.updatedBy = req.user;

  var saveLocation = function () {
    if (!req.body.location)
      return Promise.resolve();

    return new Promise(function (resolve, reject) {
      var loc = req.body.location;
      var query = {_id: loc._id};

      //remove _id from location to update
      loc = _.omit(loc, '_id');
      loc = _.omit(loc, '__v');
      Location.findOneAndUpdate(query, loc, {new : true}, function (err, loc) {
        if (err)
          return reject();

        oclub.location = loc;
        resolve();
      });
    });
  };

  saveLocation()
    .then(function () {
      return oclub.save();
    }).then(function () {
    res.status(200).send(oclub);
    ProfileEvents.actionPerformed('oclub', 'updated', req.oclub, req.user);
  }).catch(next);
};
 
exports.search = function(req, res, next) {
  console.log('search');
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
    req.query.page ? req.query.page : 1,
    req.query.limit ? req.query.limit : 10
  );

  var createQuery = function () {
    var query = Oclub.find(), q = {}, queryObject = {query: query};

    if (req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      query.or([
        {'email': {'$regex': keywords, '$options': 'i'}},
        {'name': {'$regex': keywords, '$options': 'i'}},
        {'shortName': {'$regex': keywords, '$options': 'i'}},
        {'contactName': {'$regex': keywords, '$options': 'i'}},
        {'statement': {'$regex': keywords, '$options': 'i'}},
        {'description': {'$regex': keywords, '$options': 'i'}}
      ]);
    }

    if (req.query.id) {
      if (typeof req.query.id === 'string') {
        query.in('_id', req.query.id.split(','));
      } else {
        query.in('_id', req.query.id);
      }
    }

    if (req.query.status) {
      q.status = req.query.status;
    }

    query.where(q);
    if (req.query.country || req.query.state || req.query.city || req.query.district) {
      var loc = {owner: 'oclub'};
      if (req.query.country) {
        loc.country = req.query.country;
      }
      if (req.query.state) {
        loc['state.state'] = req.query.state;
      }
      if (req.query.city) {
        loc['city.city'] = req.query.city;
      }
      if (req.query.district) {
        loc['district.district'] = req.query.district;
      }

      return Location.find(loc).exec().then(function (locations) {
        if (!locations.length) {
          paginator.renderEmptyResponse(res);
          return Promise.reject();
        }

        query.in('location', locations.map(function (location) {
          return location._id;
        }));
        return queryObject;
      });
    }

    return Promise.resolve(queryObject);
  };

  createQuery().then(function (query) {
    query = query.query;
    console.log('oclub search '); 
    paginator.createPaginationQuery(query)
      .populate(populateOpts.paths)
      .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate') 
      .exec(function (err, oclubs) {
        
        console.log('oclubs search executed');
        if (err){
          console.log(err);
          return next(err);
        } 
        createQuery().then(function (countQuery) {
          paginator.renderResponse(countQuery.query, oclubs, res);
        });
      });
  });
};


/**
 * Tournaments directed by the authenticated user
 */
exports.managedClubs = [
  middlewares.authentication,
  function (req, res, next) {
    var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
      req.query.page ? req.query.page : 1,
      req.query.limit ? req.query.limit : 10
    );

    var createQuery = function () {
      return Oclub.find({managers: req.user._id});
    };

    Promise.resolve(paginator.createPaginationQuery(createQuery()).exec())
      .then(function(clubs) {
        paginator.renderResponse(createQuery(), clubs, res);
      }).catch(next);
  }
];
//TODO
exports.coachedClubs = [
  middlewares.authentication,
  function (req, res, next) {
    //todo
  }
];
exports.playedClubs = [
  middlewares.authentication,
  function (req, res, next) {
    //todo
  }
];

/**
 * Delete a oclub
 */
exports.delete = [
  function(req, res, next) {
    dependentsFinder.hasDependents([
      Oteam.find({club: req.oclub._id}).count(),
      Ocmember.find({club: req.oclub._id}).count()
    ]).then(function(result) {
      if (result.hasDependents) {
        return result.renderErrorResponse(res);
      }

      next();
    }).catch(next);
  },
  function(req, res, next) {
    return req.oclub.remove()
      .then(function() {
        res.status(204).send();
      }).catch(next);
  }
];