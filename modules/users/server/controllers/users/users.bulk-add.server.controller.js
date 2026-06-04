'use strict';


var Promise = require('promise'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oteam = mongoose.model('Oteam'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  Oplayer = mongoose.model('Oplayer'),
  Oclub = mongoose.model('Oclub'),
  Otmember = mongoose.model('Otmember'),
  Ocmember = mongoose.model('Ocmember'),
  path = require('path'),
  crypto = require('crypto'),
  _ = require('lodash'),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
  tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
  otournamentTeamService = require(path.resolve('./modules/otournaments/server/services/otournamentteam.server.service')),
  middleware = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  mailer = require(path.resolve('./modules/core/server/services/mailer')),
  createInputFilter = require('../../inputfilter/create-inputfilter'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  config = require(path.resolve('./config/config')),
  HttpException = require(path.resolve('./modules/core/server/rest/http-exception')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  populateOpts = userCons.USER_POPULATE_OPTION_DEFAULT;

var targetManagers = {
  oteam: {
    find: function(id) {
      return Oteam.findOne({_id: id});
    },
    roles: ['user', 'player'],
    defaultRole: 'player',
    invalidRoleMessage: 'user_not_player',
    agentModel: Oplayer,
    createMembership: function(oteam, user, player, addedBy, req, jerseyNumber) {
      var update = {status: otmemberCons.STATUS_ACTIVE};
      if(jerseyNumber) {
        update.jerseyNumber = jerseyNumber;
      }
      return Otmember.findOneAndUpdate({team: oteam, user: user}, update , {new: true, upsert: false})
        .then(function(otmember) {
          if (otmember) return otmember;


          otmember = new Otmember({team: oteam, user: user, status: otmemberCons.STATUS_ACTIVE, addedBy: addedBy});
          if(jerseyNumber) {
            otmember.jerseyNumber = jerseyNumber;
          }
          return otmember.save();
        });
    },
    isAuthorized: function(user, oteam) {
      if (!user || !oteam ) return false;
      return utils.isUserInList(user, oteam.managers);
    }
  },
  oclub: {
    find: function(id) {
      return Oclub.findOne({_id: id});
    },
    roles: ['user', 'player'],
    defaultRole: 'player',
    invalidRoleMessage: 'user_not_player',
    agentModel: Oplayer,
    createMembership: function(oclub, user, player,addedBy) {
      return Ocmember.findOneAndUpdate({club: oclub, user: user}, {status: 'A'}, {new: true, upsert: false})
        .then(function(oclubmember) {
          if (oclubmember) return oclubmember;

          oclubmember = new Ocmember({club: oclub, user: user, status: 'A', addedBy: addedBy});
          return oclubmember.save();
        });
    },
    isAuthorized: function(user, oclub) {
      if (!user || !oclub ) return false;
      return utils.isUserInList(user, oclub.managers);
    }
  },
  odivision: {
    find: function(id, req) {
      return Odivision.findOne({_id: id}).populate('tournament')
        .then(function(odivision) {
          req.odivision = odivision;
          return odivision;
        });
    },
    roles: ['user', 'player'],
    defaultRole: 'player',
    invalidRoleMessage: 'user_not_player',
    agentModel: Oplayer,
    initiate: function(odivision, req) {
      return Promise.resolve(Oteam.findById(req.body.oteam))
        .then(function (oteam) {
          if (!oteam) {
            throw new HttpException(400, 'oteam_not_found');
          }
          req.oteam = oteam;
          return OtournamentTeam.findOne({team: oteam._id, division: odivision._id});
        }).then(function (otournamentTeam) {
          if (!otournamentTeam) {
            throw new HttpException(400, 'otournament_team_not_found');
          }
          req.otournamentTeam = otournamentTeam;
        });
    },
    createMembership: function(odivision, user, player, addedBy, req, jerseyNumber) {
      return targetManagers.oteam.createMembership(req.body.oteam, user, player, addedBy, jerseyNumber)
        .then(function(otmember) {
          otmember.user = user;
          return otournamentTeamService.addPlayer(req, otmember);
        });
    },
    isAuthorized: function(user, odivision, req) {
      return utils.isUserInList(user, req.oteam.managers);
    }
  }
};

var createNewUser = function(user, req) {

  var mailPassword = function(user, password) {
    mailer.send(
      'Welcome',
      path.resolve('modules/users/server/templates/bulkadd-newuser-password-email.server.view.html'),
        {
          user: user,
          url: config.app.site + '/email-verification/confirm/' + user.emailVerificationToken,
          language: req.user.getLang(),
          password: password
        },
        user.email,
        {dualLang: false, language: req.user.getLang()}
      ).catch(console.log.bind(console));
  };

  var generateRandomString = function(length) {
    return new Promise(function(resolve, reject) {
      crypto.randomBytes(length, function(err, buffer) {
        if (err) return reject(err);
        resolve(buffer.toString('hex').slice(0, length));
      });
    });
  };

  var saveUser = function(user) {
    return new Promise(function(resolve, reject) {
      user = new User(createInputFilter.filter(user)); 
      user.provider = 'local';
      user.roles=['user'];
      if (user.defaultRole)
        user.roles.push(user.defaultRole);  
      user.save(function(err) {
        if (err) return reject(err); 
        resolve(user);
      });
    });
  };



  return Promise.all([generateRandomString(8), generateRandomString(20)])
    .then(function(res) {
      user.password = res[0];
      user.emailVerificationToken = res[1];
      user.verificationTokenExpiry = Date.now() + 86400000; // 1 day

      // mail password to the user in the background
      mailPassword(user, res[0]);

      return saveUser(user);
    });
};

exports.bulkAdd = [
  middlewares.authentication,
  middlewares.requiredFields(['targetType', 'target', 'users']),
  function(req, res, next) {
    if (!req.body.bulkType) req.body.bulkType = 'addNew';

    if (req.body.bulkType !== 'addNew' && req.body.bulkType !== 'addExisting') {
      return res.status(400).send({message: 'Invalid bulkType'});
    }

    if (!targetManagers[req.body.targetType]) {
      return res.status(400).send({message: 'Invalid target type'});
    }

    var rejectUser = function(user, err) {
      return {user: user, valid: false, messages: errorHandler.getErrorMessages(err).map(function(message) {
        return req.translate(message);
      })};
    };

    var resolveUser = function(user, isNew, jerseyNumber) {
      return {user: user, valid: true, isNew: isNew, jerseyNumber: jerseyNumber};
    };

    var targetManager = targetManagers[req.body.targetType];
    var target;
    Promise.resolve(targetManager.find(req.body.target, req))
      .then(function(t) {
        if (!t) {
          throw new HttpException(400, 'Target does not exist');
        }

        target = t;

        if (targetManager.initiate) {
          return targetManager.initiate(target, req);
        }

      }).then(function() {
        if (!targetManager.isAuthorized(req.user, target, req)) {
          throw new HttpException(403, 'forbidden');
        }

        return Promise.all(req.body.users.map(function(row) {
          var user;
          if (Array.isArray(row)) { 
            for(var i = 0; i < row.length; i++){
              if (row[i])
                row[i]= String(row[i]).trim();
            }
            user = {
              username: row[0],
              email: row[1]
            };
          } else { 
            user = row;
          }

          if (req.body.bulkType === 'addNew') {
            if (Array.isArray(row)) {
              _.extend(
                user, {
                  displayName: row[2],
                  birthday: row[3],
                  gender: row[4],
                  idType: row[5],
                  idLast: row[6],
                  firstName: row[7],
                  lastName:row[8]
                }
              );
            }
            user.roles = targetManager.roles;
            user.defaultRole = targetManager.defaultRole;


            return createNewUser(user, req)
              .then(function(user) {
                //send jerseyNumber along
                return resolveUser(user, true, row[9]);
              }, function(err) {
                return rejectUser(user, err);
              });
          }

          return new Promise(function(resolve) {
            User.findOne().or([{email: user.email}, {username: user.username}]).exec(function(err, dbUser) {
              if (err) return resolve(rejectUser(user, err));

              if (!dbUser) {
                return resolve(rejectUser(user, {message: 'user_doesnot_exist'}));
              }

              user = dbUser;
              var isRoleValid = user.roles.some(function(role) {
                return role === targetManager.defaultRole;
              });
              if (isRoleValid) {
                return resolve(resolveUser(user, false));
              }

              return resolve(rejectUser(user, {message: targetManager.invalidRoleMessage}));
            });
          });
        }));
      }).then(function(results) {
        return Promise.all(results.map(function(result){
          if (!result.valid) {
            return Promise.resolve(result);
          }

          return targetManager.agentModel.findOne({user: result.user._id})
            .then(function(agent){
              if (!agent) {
                var AgentModel = targetManager.agentModel;
                agent = new AgentModel({user: result.user._id});
                return new Promise(function(resolve, reject) {
                  agent.save(function(err, agent) {
                    if (err) return reject(err);
                    result.agent = agent;
                    resolve(result);
                  });
                });
              }
              result.agent = agent;
              return result;
            });
        }));
      })
      .then(function(results) {
        return Promise.all(results.map(function(result){
          if (!result.valid) {
            return Promise.resolve(result);
          }

          return targetManager.createMembership(target, result.user, result.agent._id, req.user._id, req, result.jerseyNumber)
            .then(function() {
              return result;
            }).catch(function(err) {
              if (typeof err === 'string' || err instanceof String) {
                result.valid = false;
                result.messages = [req.translate(err)];
                return result;
              }
              throw err;
            });
        }));
      })
      .then(function(results) {
        var body = [];
        results.forEach(function(result){
          var row = result;
          row.user = {
            username: result.user.username,
            email: result.user.email,
            displayName: result.user.displayName
          };
          body.push(row);
        });
        res.status(200).send(body);
      })
      .catch(next);
  }
];
