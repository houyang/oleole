'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oteam = mongoose.model('Oteam'),
  Otmember = mongoose.model('Otmember'),
  Ocmember = mongoose.model('Ocmember'),
  Oplayer = mongoose.model('Oplayer'),
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
  oteamCons = require(path.resolve('./modules/oteams/server/models/oteam.server.constants')), 
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  config = require(path.resolve('./config/config')),
  teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy')),
  playerPolicy = require(path.resolve('./modules/oplayers/server/policies/oplayers.server.policy')),
  mailer = require(path.resolve('./modules/core/server/services/mailer')),
  logger = require(path.resolve('./config/lib/bunyan-logger')),
  inputfilter = require('../inputfilter/otmember.inputfilter'),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  internalMessageSender = require(path.resolve('./modules/messages/server/services/internal-message-sender')),
  UserController = require(path.resolve('./modules/users/server/controllers/users/users.profile.server.controller')),
  populateOpts = {
    paths: 'user player team',
    options: {
      populate: {
        'user': {select: userCons.USER_SELECT_FIELDS}, 
        'team': {select: oteamCons.TEAM_SELECT_FIELDS}
      }
    }
  },
  validator = require('validator'),
  Promise = require('promise');

exports.findById = [
  middlewares.validateObjectId(),
  function(req, res, next, id) {
    Otmember.findOne({_id: id})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function(otmember) {
        if (!otmember) {
          return res.status(404).sendMessage('not_found');
        }

        req.otmember = otmember;

        next();
      }, next);
  }
];

exports.inviteEmail = [
  middlewares.requiredFields(['email'], 'body'),
  function(req, res, next) {
    if (!validator.isEmail(req.body.email)) {
      return res.status(400).sendMessage('invalid_email');
    }

    return mailer.send(
      'subject.invite_application',
      path.resolve('modules/otmembers/server/templates/invitation-mail.server.view.html'),
      {
        oteam: req.oteam,
        baseUrl: config.app.site
      },
      req.body.email,
      {dualLang: false, language: req.body.language ? req.body.language: 'zh'}
    ).then(function() {
        res.status(200).sendMessage('invitation_sent_to_email');
      }, function() {
        res.status(500).sendMessage('invitation_not_sent_to_email');
      }).catch(next);
  }
];

exports.inviteUser = [
  middlewares.requiredFields(['user'], 'body'),
  function(req, res, next) {
    if (!utils.validateObjectId(req.body.user)) {
      return res.status(400).sendMessage('user_not_found');
    }

    var invite = function() {
      return Promise.resolve(User.findOne({_id: req.body.user}).exec())
        .then(function(user) {
          if (!user) {
            return res.status(400).sendMessage('user_not_found');
          }
          /*return mailer.send(
            'subject.invite_application',
            path.resolve('modules/otmembers/server/templates/invitation-mail.server.view.html'),
            {
              oteam: req.oteam,
              user: user,
              baseUrl: config.app.site
            },
            user.email,
            {dualLang: false, language: user.language}
          ).then(function() {
              res.status(200).sendMessage('user_invited_to_oteam');
            });
          */
          // Send invitation message (internal)
          return internalMessageSender.send(
            'user', // category
            'subject.invite_application', //subject
            path.resolve('modules/otmembers/server/templates/invitation-message.server.view.html'),
            {
              oteam: req.oteam, 
              baseUrl: config.app.site
            },
            req.user, // sender
            {language: req.user.getLang(), oteam: req.oteam, receiver:user}
          ).then(function() {
              res.status(200).sendMessage('team_invitation_sent_to_message');
            });
        });
    };

    Promise.resolve(Otmember.findOne({team: req.oteam._id, user: req.body.user}).exec())
      .then(function(otmember) {
        if (!otmember) return invite();

        if (otmember.status === otmemberCons.STATUS_ACTIVE) {
          return res.status(400).sendMessage('already_player_in_team');
        }

        if (otmember.status === otmemberCons.STATUS_APPLIED) {
          return res.status(400).sendMessage('player_has_already_applied');
        }

        if (otmember.status === otmemberCons.STATUS_DEACTIVE) {
          return invite();
        }
      }).catch(next);
  }
];

exports.apply = [
  middlewares.allowedRoles([userCons.ROLE_PLAYER]),
  function(req, res, next) {

    var oteam = req.oteam;

    var create = function() {
      return Promise.resolve(Oplayer.findOne({user: req.user}).exec())
        .then(function(oplayer) { 
          var otmember = new Otmember({
            user: req.user,
            // player: oplayer,
            team: oteam,
            status: otmemberCons.STATUS_APPLIED,
            addedBy: req.user
          });
          return otmember.save();
        });
    };

    Promise.resolve(Otmember.findOne({team: oteam._id, user: req.user._id}).exec())
      .then(function(otmember) {
        if (!otmember) return create();

        if (otmember.status === otmemberCons.STATUS_ACTIVE) {
          return res.status(400).sendMessage('already_player_of_team');
        }

        if (otmember.status === otmemberCons.STATUS_APPLIED) {
          return res.status(400).sendMessage('already_applied_to_team');
        }

        // change deactive to active
        otmember.status = otmemberCons.STATUS_APPLIED;

        return otmember.save();
      }).then(function(result) {
        if (!(result instanceof Otmember)) return;
        res.status(201).send(result);

        // send mail later
        var emailUsers = [];
        if (oteam.headCoach)
          emailUsers.push(oteam.headCoach);
        if (oteam.managers && oteam.managers.length > 0) {
          emailUsers = emailUsers.concat(oteam.managers);
        }
        
        emailUsers.forEach(function(emailUser){
          Promise.resolve(User.findOne({_id: emailUser._id}).exec())
              .then(function(toUser) { 
                return mailer.send(
                  'subject.join_application',
                  path.resolve('modules/otmembers/server/templates/application-mail.server.view.html'),
                  {
                    otmember: result,
                    oteam: req.oteam,
                    user: req.user,
                    baseUrl: config.app.site + '/oteams/' + req.oteam._id + '/members/managed'
                  },
                  toUser.email,
                  {dualLang: false, language: toUser.language}
                );
              }
            ).catch(function(err){
                logger.error(err);
              });
              
          Promise.resolve(User.findOne({_id: emailUser._id}).exec())
              .then(function(toUser) { 
                return internalMessageSender.send(
                'user', // category
                'subject.join_application', //subject
                path.resolve('modules/otmembers/server/templates/application-message.server.view.html'),
                  {
                    otmember: result,
                    oteam: req.oteam, 
                    user: req.user,
                    baseUrl: config.app.site + '/oteams/' + req.oteam._id + '/members/managed'
                  },
                  req.user,
                  {language: req.user.getLang(), oteam: req.oteam, receiver:toUser}
                  
                ); 
              }
            ).catch(function(err){
                logger.error(err);
              });
        });
        ProfileEvents.actionPerformed('otmember', 'applied', result, req.user);
      }).catch(next);
      
  }
];

/*exports.create = [
  middlewares.allowedRoles([userCons.ROLE_MANAGER, userCons.ROLE_COACH, userCons.ROLE_PLAYER]),
  middlewares.requiredFields(['type']),
  function(req, res, next) {
    switch(req.body.type)
    {
      case 'add':
        addPlayer(req, res, next);
        break;
      case 'apply':
        apply(req, res, next);
        break;
    }
  }
];*/

var findTeamByOtmember = function(req, res, next) {
  // find oteam and add to req for policy to validate 
  if (!req.otmember)
     return res.status(400).sendMessage('user_not_found');
  
  var teamId = req.otmember.team;
  if (req.otmember.team._id)
    teamId = req.otmember.team._id; 
  Promise.resolve(Oteam.findOne({_id: teamId}).exec())
    .then(function(oteam) { 
      req.oteam = oteam; 
      next();
    }).catch(next);
};

var findPlayerByOtmember = function(req, res, next) {
  // find oteam and add to req for policy to validate
  Promise.resolve(Oplayer.findOne({user: req.otmember.user}).exec())
    .then(function(oplayer) {
      req.oplayer = oplayer;
      next();
    }).catch(next);
};

exports.acceptApplication = [
  findTeamByOtmember,
  teamPolicy.isAllowed,
  function(req, res, next) {
    req.otmember.status = otmemberCons.STATUS_ACTIVE;
    req.otmember.addedBy = req.user;
    Promise.resolve(req.otmember.save())
      .then(function(otmember) {
        if(!req.oteam.club) {
          return [otmember];
        }
        //if the team is involved in a club, make the team member, club member as well.
        return Ocmember.findOne({user: otmember.user, club: req.oteam.club}).select('_id').then(function(memberexists) {
          if(memberexists) {
            return [otmember, memberexists];
          }
          var ocmember = new Ocmember({
            user: otmember.user,
            club: req.oteam.club,
            player: otmember.user,
            addedBy: otmember.addedBy,
            status: otmember.status,
            joinDate: Date.now()
          });
          return Promise.all([otmember, ocmember.save()]);
        }).catch(next);
      })
      .then(function(results) {
        res.status(200).send(results[0]);
        ProfileEvents.actionPerformed('otmember', 'accepted', req.otmember, req.user);
      })
        .catch(next);
  }
];

exports.rejectApplication = [
  findTeamByOtmember,
  teamPolicy.isAllowed,
  function(req, res, next) {
    Promise.resolve(req.otmember.remove())
      .then(function() {
        res.status(204).send();
        ProfileEvents.actionPerformed('otmember', 'rejected', req.otmember, req.user);
      })
      .catch(next);
  }
];


// remove is similiar to reject
// the document is removed from the collection
exports.remove = [
  findTeamByOtmember, 
  middlewares.authorization(function(req) {
    // either player is granted to remove
    // or team is granted to remove
    return playerPolicy.isGranted(req, req.otmember) || teamPolicy.isGranted(req);
  }),
  function(req, res, next) {
    var prevStatus = req.otmember.status;
    Promise.resolve(req.otmember.remove())
      .then(function() {
        res.status(204).send();
        if(prevStatus === otmemberCons.STATUS_ACTIVE) {
          ProfileEvents.actionPerformed('otmember', 'removed', req.otmember, req.user);
        }

      })
      .catch(next);
  }
];

exports.deactivate = [
    middlewares.authorization(function(req) {
      // either player is granted to remove
      // or team is granted to remove
      return playerPolicy.isGranted(req, req.otmember);
    }),
  function(req, res, next) {
    var prevStatus = req.otmember.status;
    req.otmember.status = otmemberCons.STATUS_DEACTIVE;
    Promise.resolve(req.otmember.save())
      .then(function(otmember) {
        res.status(200).send(otmember);
        if(prevStatus === otmemberCons.STATUS_ACTIVE) {
          ProfileEvents.actionPerformed('otmember', 'deactivated', req.otmember, req.user);
        }

      })
      .catch(next);
  }
];

exports.findPlayerinTeam = [
  function(req, res, next) {
    if (!req.oteam || !req.user){
      return res.status(404).sendMessage('not_found');
    }
    Promise.resolve(Otmember.findOne({team: req.oteam._id, user: req.user._id})
    .deepPopulate(populateOpts.paths, populateOpts.options)   
    .exec())
      .then(function(otmember) {
        if (otmember) return res.status(200).send(otmember);

        return res.status(404).sendMessage('not_found');
      }).catch(next);
  }
];

exports.read = function(req, res) {
  return res.status(200).send(req.otmember);
};

var search = function(req, res, next, q, populatePaths, options) {
  if (req.query.status) {
    q.status = req.query.status;
  }

  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Otmember.find(q), queryObject = {query: query};
      if(req.query.keywords) {
          return UserController.getUsersIdByKeyword(req.query.keywords)
              .then(function(users) {
                  query.in('user', users);
                  return queryObject;
              });
      }
    return Promise.resolve(queryObject);
  };

  createQuery().then(function (query) {
    query = query.query;
    return paginator.createPaginationQuery(query)
      .deepPopulate(populatePaths, options || populateOpts.options)
      .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
      .exec();
  }).then(function (otmembers) {
    return Promise.all([otmembers, createQuery()]);
  }).then(function (result) {
    paginator.renderResponse(result[1].query, result[0], res);
  }).catch(next);
};

 
exports.listTeamatePlayers = [
  middlewares.authentication,
  function(req, res, next) {
    if (teamPolicy.isGranted(req)) return next();

    // check if user is the team player
    Otmember.findOne({team: req.oteam._id, user: req.user})
      .then(function (otmember) {
        if (!otmember) return res.status(403).sendMessage('forbidden'); 
        next();
      });
  },
  function(req, res, next) {
    var populateOptions = {
      populate: {
        'user': {select: userCons.USER_TEAMATES_SELECT_FIELDS}, 
        'team': {select: oteamCons.TEAM_SELECT_FIELDS}
      
      }
    };
    search(req, res, next, {team: req.oteam._id},'user team', populateOptions);
  }
];

exports.searchTeamPlayers = [
  middlewares.authentication,
   
  function(req, res, next) {
    if(!req.query.status) {
      req.query.status = otmemberCons.STATUS_ACTIVE; //public view: only active members
    }
    search(req, res, next, {team: req.oteam._id}, 'user team');
  }
];

exports.searchAffiliatedTeams = [
    middlewares.authentication,
    function(req, res, next) {
      Oplayer.findOne({user: req.user._id}).select('user').populate('user').then(function(oplayer) {
        if(!oplayer) {
          return res.status(403).sendMessage('forbidden');
        }
        req.oplayer = oplayer;
        next();
      }).catch(next);
    },
    middlewares.authorization(function(req) {
      // either player is granted to remove
      // or team is granted to remove
      return playerPolicy.isGranted(req, req.oplayer);
    }),function(req, res, next) {
  search(req, res, next, {user: req.user._id}, 'team');
}];
 
exports.searchTeamsByPlayerId = function (req, res, next) {
  Promise.resolve(Oplayer.findOne({user: req.otmember.user}).exec())
    .then(function(oplayer) {
      req.oplayer = oplayer;
  
      return search(req, res, next, {player: req.oplayer._id}, 'team');
       
    }).catch(next);
};

exports.searchTeamsByUserId = function (req, res, next) {
  return search(req, res, next, {user: req.profile._id}, 'team');
};


exports.update = [
    middlewares.authentication,
    function (req, res, next) {
      var otmember = _.extend(req.otmember, inputfilter.filter(req.body));
      otmember.updatedBy = req.user;

      otmember.save().then(function () {
        res.status(200).send(otmember);
        ProfileEvents.actionPerformed('otmember', 'updated', req.otmember, req.user);
      }).catch(function(err) {
        console.log(err);
        next(err);
      });
    }
];