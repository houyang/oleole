'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oclub = mongoose.model('Oclub'),
  Ocmember = mongoose.model('Ocmember'),
  Oplayer = mongoose.model('Oplayer'),
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  OcmemberCons = require(path.resolve('./modules/ocmembers/server/models/ocmember.server.constants')),
  oclubCons = require(path.resolve('./modules/oclubs/server/models/oclub.server.constants')), 
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  config = require(path.resolve('./config/config')),
  clubPolicy = require(path.resolve('./modules/oclubs/server/policies/oclubs.server.policy')),
  playerPolicy = require(path.resolve('./modules/oplayers/server/policies/oplayers.server.policy')),
  mailer = require(path.resolve('./modules/core/server/services/mailer')),
  logger = require(path.resolve('./config/lib/bunyan-logger')),
  inputfilter = require('../inputfilter/ocmember.inputfilter'),
  internalMessageSender = require(path.resolve('./modules/messages/server/services/internal-message-sender')),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  populateOpts = {
    paths: 'user player club',
    options: {
      populate: {
        'user': {select: userCons.USER_SELECT_FIELDS}, 
        'club': {select: oclubCons.TEAM_SELECT_FIELDS}
      }
    }
  },
  validator = require('validator'),
  Promise = require('promise');

exports.findById = [
  middlewares.validateObjectId(),
  function(req, res, next, id) {
    Ocmember.findOne({_id: id})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function(ocmember) {
        if (!ocmember) {
          return res.status(404).sendMessage('not_found');
        }

        req.ocmember = ocmember;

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
      path.resolve('modules/ocmembers/server/templates/invitation-mail.server.view.html'),
      {
        oclub: req.oclub,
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
         
          // Send invitation message (internal)
          return internalMessageSender.send(
            'user', // category
            'subject.invite_application', //subject
            path.resolve('modules/ocmembers/server/templates/invitation-message.server.view.html'),
            {
              oclub: req.oclub,
              user: user,
              baseUrl: config.app.site
            },
            req.user, // sender
            {language: req.user.getLang(), oclub: req.oclub, receiver:user}
          ).then(function() {
              res.status(200).sendMessage('user_invited_to_oclub');
            });
        });
    };

    Promise.resolve(Ocmember.findOne({club: req.oclub._id, user: req.body.user}).exec())
      .then(function(ocmember) {
        if (!ocmember) return invite();

        if (ocmember.status === OcmemberCons.STATUS_ACTIVE) {
          return res.status(400).sendMessage('already_player_in_club');
        }

        if (ocmember.status === OcmemberCons.STATUS_APPLIED) {
          return res.status(400).sendMessage('player_has_already_applied');
        }

        if (ocmember.status === OcmemberCons.STATUS_DEACTIVE) {
          return invite();
        }
      }).catch(next);
  }
];

exports.apply = [
  middlewares.allowedRoles([userCons.ROLE_PLAYER]),
  function(req, res, next) {

    var oclub = req.oclub;

    var create = function() {
      return Promise.resolve(Oplayer.findOne({user: req.user}).exec())
        .then(function(oplayer) {
          if(!oplayer) {
            return res.status(400).sendMessage('not_a_player');
          }

          var ocmember = new Ocmember({
            user: req.user,
            player: req.user,
            club: oclub,
            status: OcmemberCons.STATUS_APPLIED,
            addedBy: req.user
          });
          return ocmember.save();
        });
    };

    Promise.resolve(Ocmember.findOne({club: oclub._id, user: req.user._id}).exec())
      .then(function(ocmember) {
        if (!ocmember) return create();

        if (ocmember.status === OcmemberCons.STATUS_ACTIVE) {
          return res.status(400).sendMessage('already_player_of_club');
        }

        if (ocmember.status === OcmemberCons.STATUS_APPLIED) {
          return res.status(400).sendMessage('already_applied_to_club');
        }

        // change deactive to active
        ocmember.status = OcmemberCons.STATUS_APPLIED;

        return ocmember.save();
      }).then(function(result) {
        if (!(result instanceof Ocmember)) return;
        res.status(201).send(result);
        var ocmember = result;

        // send mail later
        var emailUsers = [];
        if (oclub.headCoach)
          emailUsers.push(oclub.headCoach);
        if (oclub.managers && oclub.managers.length > 0) {
          emailUsers = emailUsers.concat(oclub.managers);
        }
        
        emailUsers.forEach(function(emailUser){
          Promise.resolve(User.findOne({_id: emailUser._id}).exec())
              .then(function(headCoach) {
                return mailer.send(
                  'subject.join_application',
                  path.resolve('modules/ocmembers/server/templates/application-mail.server.view.html'),
                  {
                    ocmember: result,
                    oclub: req.oclub,
                    user: req.user,
                    baseUrl: config.app.site + '/oclubs/' + req.oclub._id + '/members/managed'
                  },
                  headCoach.email,
                  {dualLang: false, language: headCoach.language}
                );
              }
            ).catch(function(err){
                logger.error(err);
              });
        });
        ProfileEvents.actionPerformed('ocmember', 'applied', ocmember, req.user);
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

var findTeamByOcmember = function(req, res, next) {
  // find oclub and add to req for policy to validate
  Promise.resolve(Oclub.findOne({_id: req.ocmember.club}).exec())
    .then(function(oclub) {
      req.oclub = oclub;
      next();
    }).catch(next);
};

var findPlayerByOcmember = function(req, res, next) {
  // find oclub and add to req for policy to validate
  Promise.resolve(Oplayer.findOne({user: req.ocmember.user}).exec())
    .then(function(oplayer) {
      req.oplayer = oplayer;
      next();
    }).catch(next);
};

exports.acceptApplication = [
  findTeamByOcmember,
  clubPolicy.isAllowed,
  function(req, res, next) {
    req.ocmember.status = OcmemberCons.STATUS_ACTIVE;
    req.ocmember.addedBy = req.user;
    Promise.resolve(req.ocmember.save())
      .then(function(ocmember) {
        res.status(200).send(ocmember);
        ProfileEvents.actionPerformed('ocmember', 'accepted', req.ocmember, req.user);
      })
      .catch(next);
  }
];

exports.rejectApplication = [
  findTeamByOcmember,
  clubPolicy.isAllowed,
  function(req, res, next) {
    Promise.resolve(req.ocmember.remove())
      .then(function() {
        res.status(204).send();
        ProfileEvents.actionPerformed('ocmember', 'rejected', req.ocmember, req.user);
      })
      .catch(next);
  }
];


// remove is similiar to reject
// the document is removed from the collection
exports.remove = [
  findTeamByOcmember, 
  middlewares.authorization(function(req) {
    // either player is granted to remove
    // or club is granted to remove
    return playerPolicy.isGranted(req, req.ocmember) || clubPolicy.isGranted(req);
  }),
  function(req, res, next) {
    var prevStatus = req.ocmember.status;
    Promise.resolve(req.ocmember.remove())
      .then(function() {
        res.status(204).send();
        if(prevStatus === OcmemberCons.STATUS_ACTIVE) {
          ProfileEvents.actionPerformed('ocmember', 'removed', req.ocmember, req.user);
        }
      })
      .catch(next);
  }
];

exports.deactivate = [
    middlewares.authorization(function(req) {
      // either player is granted to remove
      // or club is granted to remove
      return playerPolicy.isGranted(req, req.ocmember);
    }),
  function(req, res, next) {
    var prevStatus = req.ocmember.status;
    req.ocmember.status = OcmemberCons.STATUS_DEACTIVE;
    Promise.resolve(req.ocmember.save())
      .then(function(ocmember) {
        res.status(200).send(ocmember);
        if(prevStatus === OcmemberCons.STATUS_ACTIVE) {
          ProfileEvents.actionPerformed('ocmember', 'deactivated', req.ocmember, req.user);
        }
      })
      .catch(next);
  }
];

exports.findPlayerinClub = [
  function(req, res, next) {
    Promise.resolve(Ocmember.findOne({club: req.oclub._id, user: req.user._id})
    .deepPopulate(populateOpts.paths, populateOpts.options)   
    .exec())
      .then(function(ocmember) {
        if (ocmember) return res.status(200).send(ocmember);

        return res.status(404).sendMessage('not_found');
      }).catch(next);
  }
];

exports.read = function(req, res) {
  return res.status(200).send(req.ocmember);
};

var search = function(req, res, next, q, populatePaths) {
  if (req.query.status) {
    q.status = req.query.status;
  }

  var createQuery = function() {
    return Ocmember.find(q);
  };

  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  paginator.createPaginationQuery(createQuery())
    .deepPopulate(populatePaths, populateOpts.options)
    .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
    .exec()
    .then(function(ocmembers) {
      console.log(ocmembers);
      paginator.renderResponse(createQuery(), ocmembers, res);
    }, next);
};

exports.searchClubPlayers = [
  middlewares.authentication,
  function(req, res, next) {
    if (clubPolicy.isGranted(req)) return next();

    // check if user is the club player
    Ocmember.findOne({club: req.oclub._id, user: req.user})
      .then(function (ocmember) {
        if (!ocmember) return res.status(403).sendMessage('forbidden');

        next();
      });
  },
  function(req, res, next) {
    search(req, res, next, {club: req.oclub._id}, 'user club');
  }
];

exports.searchAffiliatedClubs = [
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
      // or club is granted to remove
      return playerPolicy.isGranted(req, req.oplayer);
    }),function(req, res, next) {
  search(req, res, next, {user: req.user._id}, 'club');
}];
 
exports.searchClubsByPlayerId = function (req, res, next) {
  Promise.resolve(Oplayer.findOne({user: req.ocmember.user}).exec())
    .then(function(oplayer) {
      req.oplayer = oplayer;
  
      return search(req, res, next, {player: req.oplayer._id}, 'club');
       
    }).catch(next);
};

exports.searchClubsByUserId = function (req, res, next) {
  return search(req, res, next, {user: req.profile._id}, 'club');
};


exports.update = [
    middlewares.authentication,
    function (req, res, next) {
      var ocmember = _.extend(req.ocmember, inputfilter.filter(req.body));
      ocmember.updatedBy = req.user;

      ocmember.save().then(function () {
        res.status(200).send(ocmember);
        ProfileEvents.actionPerformed('ocmember', 'updated', req.ocmember, req.user);
      }).catch(function(err) {
        console.log(err);
        next(err);
      });
    }
];