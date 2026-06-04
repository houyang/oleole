'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oteam = mongoose.model('Oteam'),
  Oclub = mongoose.model('Oclub'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  Otmember = mongoose.model('Otmember'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  Oplayer = mongoose.model('Oplayer'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  _ = require('lodash'),
  forge = require('node-forge'),
  path = require('path'),
  config = require(path.resolve('./config/config')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  otournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
  oteamCons = require(path.resolve('./modules/oteams/server/models/oteam.server.constants')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
  oteamsController = require(path.resolve('./modules/oteams/server/controllers/oteams.server.controller')),
  odivisionsController = require('./odivisions.server.controller'),
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  oplayersController = require(path.resolve('./modules/oplayers/server/controllers/oplayers.server.controller')),
  ogamesController = require(path.resolve('./modules/ogames/server/controllers/ogames.server.controller')),
  otournamentTeamService = require('../services/otournamentteam.server.service'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  tournamentPolicy = require('../policies/otournaments.server.policy'),
  teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy')),
  playerPolicy = require(path.resolve('./modules/oplayers/server/policies/oplayers.server.policy')),
  mailer = require(path.resolve('./modules/core/server/services/mailer')),
  internalMessageSender = require(path.resolve('./modules/messages/server/services/internal-message-sender')),
  HttpException = require(path.resolve('./modules/core/server/rest/http-exception')),
  logger = require(path.resolve('./config/lib/bunyan-logger')),
  responseBuilder = require(path.resolve('./modules/core/server/response-builders/aggregate-builder')),
  inputfilter = require(path.resolve('./modules/otournaments/server/inputfilter/otournamentteam.inputfilter')),
  inputfilterTournamentPlayer = require(path.resolve('./modules/otournaments/server/inputfilter/otournamentplayer.inputfilter')),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  populateOpts = {
    paths: 'club team managers captains coaches division tournament tournament.sponsors team.managers',
    options: {
      populate: {
        'coaches': {select: userCons.USER_SELECT_FIELDS},
        'managers': {select: userCons.USER_SELECT_FIELDS},
        //'players': {select: oplayerCons.USER_SELECT_FIELDS},
        'captains': {select: userCons.USER_SELECT_FIELDS},
        'team': {select: oteamCons.TEAM_SELECT_FIELDS},
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS},
        'tournament.sponsors': {select: sponsorCons.SPONSOR_SELECT_FIELDS},
        'division': {select: otournamentCons.DIVISION_SELECT_FIELDS},
        'team.managers': {select: userCons.USER_SELECT_FIELDS}
      }
    }
  },
  playerPopulateOpts = {
    paths: 'team tournament user',
    options: {
      populate: {
        'division':{select: otournamentCons.DIVISION_SELECT_FIELDS},
        'user': {select: userCons.TEAM_SELECT_FIELDS},
        'team': {select: oteamCons.TEAM_SELECT_FIELDS},
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS}
      }
    }
  },
  validator = require('validator'),
  Promise = require('promise');

exports.findById = [

  middlewares.validateObjectId(),
  function(req, res, next, id) {
    OtournamentTeam.findOne({_id: id})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function(otournamentTeam) {
        if (!otournamentTeam) {
          return res.status(404).sendMessage('not_found');
        }

        req.otournamentTeam = otournamentTeam;

        next();
      }, next);
  }
];

// encrypt
exports.createInvitationToken = function(oteam, odivision) {
  var cipher = forge.cipher.createCipher('AES-CBC', config.invitationTokenSecret);
  cipher.start({iv: 'abcdefghij'});
  cipher.update(forge.util.createBuffer(JSON.stringify({oteamId: String(oteam._id), odivisionId: String(odivision._id)})));
  cipher.finish();

  return cipher.output.toHex();
};

// decrypt
var parseInvitationToken = function(token) {
  var decipher = forge.cipher.createDecipher('AES-CBC', config.invitationTokenSecret);
  decipher.start({iv: 'abcdefghij'});
  var buffer = forge.util.createBuffer();
  buffer.putBytes(forge.util.hexToBytes(token));
  decipher.update(buffer);
  if (!decipher.finish()) return false;
  var plain = decipher.output.data;

  if (!plain) {
    return false;
  }

  return JSON.parse(plain);
};

exports.inviteTeam = [
  function(req, res, next) {
    Otournament.findById(req.odivision.tournament._id)
      .exec()
      .then(function(otournament) { 
        req.otournament = otournament;
        next();
      });
  },
  tournamentPolicy.isAllowed,
  middlewares.requiredFields(['team'], 'body'),
  function(req, res, next) {
    if (!utils.validateObjectId(req.body.team)) {
      return res.status(400).sendMessage('team_not_found');
    }

    Promise.resolve(OtournamentTeam.findOne({division: req.odivision._id, team: req.body.team}).exec())
      .then(function(otournamentTeam) {
        if (!otournamentTeam) return next();

        if (otournamentTeam.status === tournamentTeamCons.TEAM_STATUS_ACTIVE) {
          return res.status(400).sendMessage('already_team_in_division');
        }

        if (otournamentTeam.status === tournamentTeamCons.TEAM_STATUS_APPLIED) {
          return res.status(400).sendMessage('team_has_already_applied');
        }

        if (otournamentTeam.status === tournamentTeamCons.TEAM_STATUS_DEACTIVE) {
          return next();
        }
      }).catch(next);
  },
  function(req, res, next) {
    Promise.resolve(Oteam.findOne({_id: req.body.team}).populate('managers headCoach').exec())
      .then(function(oteam) {
        if (!oteam) {
          return res.status(400).sendMessage('oteam_not_found');
        }

        req.oteam = oteam;

        next();
      });
  },
  function(req, res, next) {
    Promise.resolve(req.odivision.tournament.populate('signupCode').execPopulate())
      .then(function(otournament) {
        var inviteUrl = 'odivisions/' + req.odivision._id + '/accept-invitation/oteams/' + req.body.team + '?token=' + exports.createInvitationToken(req.oteam, req.odivision);
        if (req.otournament.signupType === otournamentCons.INVITE_SIGNUP) {
          inviteUrl += '&signupCode=' + req.otournament.signupCode;
        }

        req.oteam.managers.concat([req.oteam.headCoach]).forEach(function(receiver) {
          if (!receiver) return Promise.resolve();
          
          // Send invitation message (internal)
          internalMessageSender.send(
              'oteam', // category
              'subject.invite_application', //subject
              path.resolve('modules/otournaments/server/templates/invitation-message.server.view.html'),
              {
                oteam: req.oteam,
                odivision: req.odivision,
                inviteUrl: inviteUrl,
                baseUrl: config.app.site
              },
              req.user, // sender
              {language: req.user.getLang(), oteam: req.oteam, receiver:receiver}
            );
          //send mail in background
          mailer.send(
            'subject.invite_application',
            path.resolve('modules/otournaments/server/templates/invitation-mail.server.view.html'),
            {
              receiver: receiver,
              oteam: req.oteam,
              odivision: req.odivision,
              inviteUrl: inviteUrl,
              baseUrl: config.app.site
            },
            receiver.email,
            {dualLang: false, language: receiver.language}
          ); 
        });

         
      }).then(function() {
        res.status(200).sendMessage('team_invited_to_division');

      }).catch(next);
  }
];

var apply = [
  teamPolicy.isAllowed,
  function(req, res, next) {
    if (!req.oteam || !req.oteam._id ) {
      return res.status(400).sendMessage('eInvalidData');
    }
    if (!req.odivision || !req.odivision.tournament ) {
      return res.status(400).sendMessage('eInvalidData');
    }
    //TODO query by team and division instead
    OtournamentTeam.findOne({team: req.oteam._id, tournament: req.odivision.tournament})
      .exec()
      .then(function(otournamentTeam) {
        if (!otournamentTeam) return next();

        if (otournamentTeam.status === tournamentTeamCons.TEAM_STATUS_ACTIVE) {
          return res.status(400).sendMessage('already_participating_tournament');
        }

        if (otournamentTeam.status === tournamentTeamCons.TEAM_STATUS_APPLIED) {
          return res.status(400).sendMessage('already_applied_to_tournament');
        }
      }, next);
  },
  function(req, res, next) {
    if (req.otournament.signupLastDate) {
      var d = new Date(req.otournament.signupLastDate);
      d.setDate(d.getDate() + 1);
      if (new Date().getTime() >= d.getTime()) {
        return res.status(400).sendMessage('already_tournament_deadline_passed');
      }
    }

    if (req.body.players && req.body.players.length > req.odivision.teamPlayerMaxNum) {
      return res.status(400).sendMessage(req.translate('division_player_limit'));
    }

    req.otournamentTeam = new OtournamentTeam({
      team: req.oteam,
      division: req.odivision,
      tournament: req.otournament,
      status: tournamentTeamCons.TEAM_STATUS_APPLIED,
      managers: req.body.managers,
      coaches: req.body.coaches
    });
    if (!req.oteam.club) {
      return next();
    }

    Oclub.findOne({_id: req.oteam.club})
      .exec()
      .then(function(oclub) {
        if (oclub) {
          req.otournamentTeam.club = oclub;
          req.otournamentTeam.managers = oclub.managers;
        }
        next();
      }, next);
  },
  function(req, res, next) {
    req.otournamentTeam.save()
      .then(function() {
        ProfileEvents.actionPerformed('otournamentteam', 'created', req.otournamentTeam, req.user);
        next();
      }, next);
  },
  function(req, res, next) {
    if (!req.oteam.club) {
      return next();
    }
    //check if club is already in tournament, if not then emit the clubJoined event which will be used to
    // calculate clubCount in tournament
    OtournamentTeam.findOne({club: req.otournamentTeam.club, tournament: req.otournament}).then(function(otournamentTeam) {
      if(!otournamentTeam) {
        ProfileEvents.actionPerformed('otournamentteam', 'clubJoined', req.otournamentTeam, req.user);
      }
      next();
    }).catch(next);
  },
  function(req, res, next) {
    // Send invitation message (internal)
    // in background
    internalMessageSender.send(
      'otournament', // category
      'subject.apply_division', //subject
      path.resolve('modules/otournaments/server/templates/apply-division-message.server.view.html'),
      {
        otournamentTeam: req.otournamentTeam,
        baseUrl: config.app.site
      },
      req.user, // sender
      {language: req.user.getLang(), otournament: req.odivision.tournament}
    );

    req.otournament.populate('directors', function(err) {
      if (err) {
        return logger.error(err);
      }

      // Send email (internal)
      // in background
      req.otournament.directors.forEach(function(director) {
        mailer.send(
          'subject.apply_division',
          path.resolve('modules/otournaments/server/templates/apply-division-mail.server.view.html'),
          {
            otournamentTeam: req.otournamentTeam,
            director: director,
            baseUrl: config.app.site
          },
          director.email,
          {dualLang: false, language: director.language}
        );
      });
    });

    if (!req.body.players) {
      return next();
    }

    Promise.resolve(Oplayer.find({_id: {$in: req.body.players}}).select('user').populate('user'))
      .then(function(oplayers) {
        var users = oplayers.map(function(oplayer){
          return oplayer.user._id;
        });

        return Promise.all([oplayers, OtournamentPlayer.find({user: {$in: users}, tournament: req.otournamentTeam.tournament})]);
      }).then(function(res) {
        return res[0].filter(function(oplayer) {
          return !res[1].some(function(otournamentPlayer) {
            return utils.equals(otournamentPlayer.user, oplayer.user);
          });
        });
      }).then(function(oplayers) {
        return Promise.all([
          oplayers,
          Promise.all(oplayers.map(function(oplayer) {
            return otournamentTeamService.addPlayer(req, oplayer.user, false, false, false);
          }))
        ]);
      }).then(function(res) {
        req.otournamentTeam.players = res[0].map(function(oplayer){
          return oplayer.user._id;
        });
        next();
      }).catch(next);

  },
  function(req, res) {
    ProfileEvents.actionPerformed('otournamentteam', 'playersAdded', req.otournamentTeam, req.otournamentTeam.players.length);
    res.status(201).send(req.otournamentTeam);
  }
];

exports.applyToDivision = [
  middlewares.requiredFields(['oteam'], 'body'),
  function(req, res, next) { 
    oteamsController.findOneById(req.body.oteam, 400)(req, res, next);
  },
  teamPolicy.isAllowed,
  function(req, res, next) {
    if (req.odivision.tournament.signupType === otournamentCons.INVITE_SIGNUP) {
      return res.status(403).sendMessage('invited_signup_forbidden');
    }
    next();
  }
].concat(apply);

exports.acceptInvitation = [
  middlewares.requiredFields(['token'], 'body'),
  function(req, res, next) {
    if (req.odivision.tournament.signupType === otournamentCons.OPEN_SIGNUP) {
      return next();
    }

    // signupType=INVITE_SIGNUP
    Promise.resolve(Otournament.findById(req.odivision.tournament._id).exec())
      .then(function(otournament) {
        //TODO the invitation signupCode can be used by other teams
        //it should be decripted and then compare with the stored code. 
        if (otournament.signupCode === req.body.signupCode) {
          return next();
        }

        return res.status(403).sendMessage('forbidden');
      });
  },
  function(req, res, next) {
    var result = parseInvitationToken(req.body.token); 
    if (!result) {
      return res.status(403).sendMessage('forbidden');
    }
    req.odivisionId = result.odivisionId;
    oteamsController.findOneById(result.oteamId, 400)(req, res, next);
  },
  teamPolicy.isAllowed,
  function(req, res, next) {
    odivisionsController.findOne(req.odivisionId, 400)(req, res, next);
  }
].concat(apply);

var checkTeamParticipation = function(q, req, res, next) {
  OtournamentTeam.findOne(_.extend({team: req.oteam._id}, q))
    .deepPopulate(populateOpts.paths, populateOpts.options)
    .then(function(otournamentTeam) {
      if (otournamentTeam) return res.status(200).send(otournamentTeam);

      return res.status(404).sendMessage('not_found');
    }, next);
};

exports.findOneTeamInTournament = function(req, res, next) {
  checkTeamParticipation({tournament: req.otournament._id}, req, res, next);
};

exports.findTeamInTournament = function(req, res, next) {
  checkTeamParticipation({tournament: req.otournament._id}, req, res, next);
};

exports.findTeamInDivision = function(req, res, next) {
  checkTeamParticipation({division: req.odivision._id}, req, res, next);
};
var search = function(req, res, next, q, populatePaths) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
    req.query.page ? req.query.page : 1,
    req.query.limit ? req.query.limit : 10
  );

  if (req.query.status) {
    q.status = req.query.status;
  }

  var createQuery = function() {
    var query = OtournamentTeam.find(q), queryObject = {query: query};
    if (req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      var oteamQuery = Oteam.find();
      oteamQuery.or([
        {'email': {'$regex': keywords, '$options': 'i'}},
        {'name': {'$regex': keywords, '$options': 'i'}},
        {'shortName': {'$regex': keywords, '$options': 'i'}},
        {'contactName': {'$regex': keywords, '$options': 'i'}},
        {'statement': {'$regex': keywords, '$options': 'i'}},
        {'description': {'$regex': keywords, '$options': 'i'}}
      ]);
      return oteamQuery.select('_id')
        .exec()
        .then(function(oteams) {
          if (!oteams.length) {
            paginator.renderEmptyResponse(res);
            return Promise.reject();
          }
          query.in('team', oteams.map(function (oteam) {
            return oteam._id;
          }));
          return queryObject;
        });
    }
    return Promise.resolve(queryObject);
  };

  createQuery().then(function (query) {
    query = query.query;
    return paginator.createPaginationQuery(query)
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
      .exec();
  }).then(function (otournamentTeams) {
    return Promise.all([otournamentTeams, createQuery()]);
  }).then(function (result) {
    paginator.renderResponse(result[1].query, result[0], res);
  }).catch(next);
};

exports.teamsOfTournament = function(req, res, next) {
  search(req, res, next, {tournament: req.params.tournamentId}, populateOpts);
};

exports.teamsOfDivision = function(req, res, next) {
  search(req, res, next, {division: req.params.divisionId}, 'team');
};

exports.searchParticipatingTournaments = function(req, res, next) {
  search(req, res, next, {team: req.oteam._id}, 'tournament division');
};

exports.searchDivisionParticipants = function(req, res, next) {
  search(req, res, next, {division: req.odivision._id}, 'team');
};

exports.read = function(req, res) {
  return res.status(200).send(req.otournamentTeam);
};

var findTournamentByOtournamentTeam = function(req, res, next) {
  // find otournament and add to req for policy to validate
  Promise.resolve(Otournament.findOne({_id: req.otournamentTeam.tournament}).exec())
    .then(function(otournament) {
      req.otournament = otournament;
      next();
    }).catch(next);
};

var findTeamByOtournamentTeam = function(req, res, next) {
  // find oteam and add to req for policy to validate
  Promise.resolve(Oteam.findOne({_id: req.otournamentTeam.team}).exec())
    .then(function(oteam) {
      req.oteam = oteam;
      next();
    }).catch(next);
};

exports.teamStandingsOfDivision = function(req, res, next) {
  if (!req.params.divisionId){
    return res.status(400).send({message: 'invalid_req_data'});
  }
  OtournamentTeam.find({division: req.params.divisionId})
    .deepPopulate(populateOpts.paths, populateOpts.options)
    .exec(function (err, oteams) {
      if(!err){  
        return ogamesController.calculateTeamStandings(req, res, function (){
          oteams.forEach(function(oteam){
            //console.log(' ...' + oteam.name + oteam._id);
            
            req.teamStandings.forEach(function(calculatedTeamStanding){
                calculatedTeamStanding.goalDifference = calculatedTeamStanding.goalCount - calculatedTeamStanding.lossGoalCount;
                if (oteam.rank && oteam.rank !== 100) {
                  if (String(calculatedTeamStanding._id) === String(oteam.team._id)){
                    calculatedTeamStanding.rank = oteam.rank;
                  }
                }
              });
            
          });
          return res.jsonp({limit: req.teamStandings.length, total: req.teamStandings.length, data: req.teamStandings});
        });
    
        
      }
      else {
        console.log(err);
        return res.status(400).send({message: 'invalid_req_data'});
      }
    }); 
};
exports.update = [
  findTournamentByOtournamentTeam,
  findTeamByOtournamentTeam,
  function(req, res, next) {
    if (tournamentPolicy.isGranted(req)) {
      req.otournamentTeam = _.extend(req.otournamentTeam, inputfilter.tournament.filter(req.body));

      return Promise.resolve(Odivision.findOne({_id: req.otournamentTeam.division}).exec())
        .then(function(odivision) {
          req.otournamentTeam.division = odivision;
          next();
        }).catch(next);
    }

    if(teamPolicy.isGranted(req)) {
      req.otournamentTeam = _.extend(req.otournamentTeam, inputfilter.team.filter(req.body));

      return next();
    }

    return res.status(403).sendMessage('forbidden');
  },
  function(req, res, next) {
    req.otournamentTeam.save()
      .then(function() {
        res.status(200).send(req.otournamentTeam);
        ProfileEvents.actionPerformed('otournamentteam', 'updated', req.otournamentTeam, req.user);
      }, next);
  }
];

exports.acceptApplication = [
  findTournamentByOtournamentTeam,
  tournamentPolicy.isAllowed,
  function(req, res, next) {
    req.otournamentTeam.status = tournamentTeamCons.TEAM_STATUS_ACTIVE;
    Promise.resolve(req.otournamentTeam.save())
      .then(function(otournamentTeam) {
        res.status(200).send(otournamentTeam);
        ProfileEvents.actionPerformed('otournamentteam', 'activated', otournamentTeam, req.user);
      })
      .catch(next);

    // Send invitation message (internal)
    internalMessageSender.send(
      'oteam', // category
      'subject.division_application_accepted', //subject
      path.resolve('modules/otournaments/server/templates/division-application-accepted-message.server.view.html'),
      {
        otournamentTeam: req.otournamentTeam,
        baseUrl: config.app.site,
        liabilityAcceptUrl: 'tournament-participations/' + req.otournamentTeam._id + '/accept-liability'
      },
      req.user, // sender
      {language: req.user.getLang(), oteam: req.otournamentTeam.team}
    );

    Oteam.findOne({_id: req.otournamentTeam.team._id})
      .populate('managers')
      .populate('headCoach')
      .then(function(oteam) {
        oteam.managers.concat([oteam.headCoach]).forEach(function(receiver) {
          if (!receiver) return;
          mailer.send(
            'subject.division_application_accepted',
            path.resolve('modules/otournaments/server/templates/division-application-accepted-mail.server.view.html'),
            {
              otournamentTeam: req.otournamentTeam,
              baseUrl: config.app.site,
              liabilityAcceptUrl: 'tournament-participations/' + req.otournamentTeam._id + '/accept-liability'
            },
            receiver.email,
            {dualLang: false, language: receiver.language}
          );
        });
      });
  }
];

var teamOrTournamentAuthMiddleware = [
  middlewares.authentication,
  findTournamentByOtournamentTeam,
  findTeamByOtournamentTeam,
  middlewares.authorization(function(req) {
    // either team manager is granted to remove
    // or tournament director is granted to remove
    return tournamentPolicy.isGranted(req) || teamPolicy.isGranted(req);
  })
];

// remove is similiar to reject
// the document is removed from the collection
exports.remove = [
  teamOrTournamentAuthMiddleware,
  function(req, res, next) {
    Promise.all([
      req.otournamentTeam.remove(),
      OtournamentPlayer.remove({team: req.otournamentTeam.team._id, tournament: req.otournamentTeam.tournament._id})
    ]).then(function() {
        res.status(204).send();
        ProfileEvents.actionPerformed('otournamentteam', 'removed', req.otournamentTeam, req.user);
      })
      .catch(next);

    // Send invitation message (internal)
    internalMessageSender.send(
      'oteam', // category
      'subject.division_application_rejected', //subject
      path.resolve('modules/otournaments/server/templates/division-application-rejected-message.server.view.html'),
      {
        otournamentTeam: req.otournamentTeam,
        baseUrl: config.app.site
      },
      req.user, // sender
      {language: req.user.getLang(), oteam: req.otournamentTeam.team}
    );

    Oteam.findOne({_id: req.otournamentTeam.team._id})
      .populate('managers')
      .populate('headCoach')
      .then(function(oteam) {
        oteam.managers.concat([oteam.headCoach]).forEach(function(receiver) {
          if (!receiver) return;
          mailer.send(
            'subject.division_application_rejected',
            path.resolve('modules/otournaments/server/templates/division-application-rejected-mail.server.view.html'),
            {
              otournamentTeam: req.otournamentTeam,
              receiver: receiver,
              baseUrl: config.app.site
            },
            receiver.email,
            {dualLang: false, language: receiver.language}
          );
        });
      });
  }
];

var prePlayerAddition = function(req, res, next) { 
  if (req.otournamentTeam.tournament.roastSealDate) {
    var d = new Date(req.otournamentTeam.tournament.roastSealDate);
    d.setDate(d.getDate() + 1); 
    if (new Date().getTime() >= d.getTime()) { 
      if (!tournamentPolicy.isGranted(req,req.otournamentTeam.tournament )){ 
        //director can still change after the date
        return res.status(400).sendMessage('tournament_already_sealed');
      }
    }
  }

  if (req.otournamentTeam.playersApprovalStatus === true) {
    return res.status(400).sendMessage('already_approved_cant_add_more_players');
  }

  next();
};

exports.addPlayer = [
  findTeamByOtournamentTeam,
  function(req, res, next){ 
    if (teamPolicy.isAllowed ||tournamentPolicy.isAllowed){
      next();
    }
    return false;
  },
  middlewares.requiredFields(['oplayer'], 'body'),
  prePlayerAddition,
  findTournamentByOtournamentTeam,
  function(req, res, next) {
    if (!utils.validateObjectId(req.body.oplayer)) {
      return res.status(400).sendMessage('oplayer_not_found');
    }
    oplayersController.findOne(req.body.oplayer, 400, 'user')(req, res, next);
  },
  function(req, res, next) {
    Promise.resolve(
      Otmember.findOne({team: req.otournamentTeam.team, user: req.oplayer.user, status: otmemberCons.STATUS_ACTIVE})
      .populate('user')
      .exec()
    ).then(function(otmember) {
        if (otmember) {
          return otournamentTeamService.addPlayer(req, otmember);
        }
        return otournamentTeamService.addPlayer(req, req.oplayer.user);
      }).then(function(otournamentPlayer) {
        ProfileEvents.actionPerformed('otournamentteam', 'playerAdded', req.otournamentTeam);
        return res.status(201).send(responseBuilder.build(otournamentPlayer, req));
      }).catch(function(err) {
        if (typeof err === 'string' || err instanceof String) {
          return res.status(400).sendMessage(err);
        }
        next(err);
      });
  }
];

exports.addOtmemberToTournamentPlayers = [
    findTeamByOtournamentTeam,
    function(req, res, next){
        if (teamPolicy.isAllowed ||tournamentPolicy.isAllowed){
            next();
        }
        return false;
    },
    middlewares.requiredFields(['otmembers'], 'body'),
    prePlayerAddition,
    findTournamentByOtournamentTeam,
    function(req, res, next) {
        console.log(req.body.otmembers);
        Promise.all(req.body.otmembers.map(function(otmember) {
            return Otmember.findOne({_id: otmember})
                .populate('user')
                .exec().then(function( otmember) {
                    return otournamentTeamService.addPlayer(req, otmember);
                });
        })).then(function(results) {
            var players = results.map(function(result) {
               return responseBuilder.build(result, req);
            });
            res.status(201).send(players);
            ProfileEvents.actionPerformed('otournamentteam', 'playersAdded', req.otournamentTeam);
        }).catch(function(err) {
            if (typeof err === 'string' || err instanceof String) {
                return res.status(400).sendMessage(err);
            }
            next(err);
        });
    }
];

exports.addAllPlayers = [
  findTeamByOtournamentTeam,
  function(req, res, next){ 
    if (teamPolicy.isAllowed ||tournamentPolicy.isAllowed){
      next();
    }
    return false;
  },
  prePlayerAddition,
  findTournamentByOtournamentTeam,
  function(req, res, next) {
    Odivision.findById(req.otournamentTeam.division._id)
      .exec()
      .then(function(odivision) {
        req.odivision = odivision;
        next();
      });
  },
  function(req, res, next) {
    var otmembers;
    Promise.resolve(Otmember.find({team: req.otournamentTeam.team, status: otmemberCons.STATUS_ACTIVE}).populate('user').exec())
      .then(function(otmembers) {

        var users = otmembers.map(function(otmember){
          return otmember.user._id;
        });

        return Promise.all([otmembers, OtournamentPlayer.find({user: {$in: users}, tournament: req.otournamentTeam.tournament})]);
      }).then(function(res) {
        return res[0].filter(function(otmember) {
          return !res[1].some(function(otournamentPlayer) {
            return utils.equals(otournamentPlayer.user, otmember.user);
          });
        });
      }).then(function(res) {
        otmembers = res;                 
        if ((req.otournamentTeam.players.length + otmembers.length) > req.odivision.teamPlayerMaxNum) {
          return Promise.reject(new HttpException(400, req.translate('division_player_limit')));
        }
      
        return Promise.all(otmembers.map(function(otmember) {
          return otournamentTeamService.addPlayer(req, otmember, false, false, false);
        }));
      }).then(function() {
        return req.otournamentTeam.save();
      }).then(function() {
        ProfileEvents.actionPerformed('otournamentteam', 'playersAdded', req.otournamentTeam, otmembers.length);
        return res.status(200).send({
          message: req.translate('players_added'),
          count: otmembers.length
        });

      }).catch(next);
  }
];

exports.findParticipatingPlayers = [
  teamOrTournamentAuthMiddleware,
  function(req, res, next) {
    req.query.user = req.otournamentTeam.players;
    next();
  },
  oplayersController.search
];

var findTeamByOtournamentPlayer = function(req, res, next) {
  // find team and add to req for policy to validate
  Oteam.findOne({_id: req.otournamentPlayer.team})
    .exec()
    .then(function(oteam) {
      req.oteam = oteam;
      next();
    }, next);
};

var findOtournamentTeamByOtournamentPlayer = function(req, res, next) {
  OtournamentTeam.findOne({tournament: req.otournamentPlayer.tournament, team: req.otournamentPlayer.team})
    .deepPopulate(populateOpts.paths, populateOpts.options)
    .exec()
    .then(function(otournamentTeam) {
      req.otournamentTeam = otournamentTeam;
      next();
    }, next);
};

exports.findPlayerParticipationById = [
  middlewares.validateObjectId(),
  function(req, res, next, id) {
    OtournamentPlayer.findOne({_id: id})
      .exec()
      .then(function(otournamentPlayer) {
        if (!otournamentPlayer) {
          return res.status(404).sendMessage('not_found');
        }

        req.otournamentPlayer = otournamentPlayer;

        next();
      }, next);
  }
];

exports.readPlayerParticipation = function(req, res) {
  return res.status(200).send(req.otournamentPlayer);
};

exports.removePlayerParticipation = [
  findTeamByOtournamentPlayer,
  function(req, res, next){ 
    if (teamPolicy.isAllowed ||tournamentPolicy.isAllowed){
      next();
    }
    return false;
  },
  findOtournamentTeamByOtournamentPlayer,
  prePlayerAddition,
  function(req, res, next) {
    req.otournamentTeam.removePlayer(req.otournamentPlayer.user);
    // the player could be captain too
    req.otournamentTeam.removeCaptain(req.otournamentPlayer.user);
    Promise.all([req.otournamentPlayer.remove(), req.otournamentTeam.save()])
      .then(function() {
        res.status(204).send({});
        ProfileEvents.actionPerformed('otournamentteam', 'playerParticipationRemoved', req.otournamentTeam, req.user);
      }, next);
  }
];

var findOtournamentPlayerByOtournamentTeam = function(req, res, next) {
  OtournamentPlayer.findOne({user: req.oplayer.user, team: req.otournamentTeam.team, tournament: req.otournamentTeam.tournament})
    .exec()
    .then(function(otournamentPlayer) {
      if (!otournamentPlayer) {
        return res.status(404).sendMessage('not_found');
      }
      req.otournamentPlayer = otournamentPlayer;
      next();
    }, next);
};
/**
 * NO PERSONAL INFOR RETURNED
 */
var searchTournamentPlayers = function(req, res, next, q, populatePaths, options) {
  if (req.query.status) {
    q.status = req.query.status;
  } 
  var createQuery = function() {
    var query = OtournamentPlayer.find(q); 
  
    if(req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      query.or([
          //{email: {$regex: keywords, $options: 'i'}},
          {displayName: {$regex: keywords, $options: 'i'}},
          //{username: {$regex: keywords, $options: 'i'}},
          {firstName: {$regex: keywords, $options: 'i'}},
          {lastName: {$regex: keywords, $options: 'i'}}
      ]);
      
    }
    var statisticsFields = ['gameCount', 'goalCount', 'redCount', 'yellowCount'];
    if(req.query.sort && statisticsFields.indexOf(req.query.sort) !== -1) {
      query.where(req.query.sort).gt(0);
    }

    if (req.query.tournament) { 
      query.where({tournament: req.query.tournament});
    }
    if(req.query.division) {
      query.where({division: req.query.division}); 
    }
    if(req.query.team) {
      query.where({team: req.query.team}); 
    }  
    if(req.query.user) {
      query.where({user: req.query.user}); 
    } 
    return query;
    
  };


  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  paginator.createPaginationQuery(createQuery())
    .deepPopulate(populatePaths||playerPopulateOpts.paths, options||playerPopulateOpts.options)
    .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
    .exec()
    .then(function(otournamentPlayers) {
      var users = otournamentPlayers.map(function(otournamentPlayer) { 
        return otournamentPlayer.user._id;
      });
      return Promise.all([otournamentPlayers]);//, Oplayer.find({user: {$in: users}})]);
    }).then(function(result) {
      var response = result[0].map(function(tournamentPlayer) {
  
        
        var row = responseBuilder.build(tournamentPlayer, req);
        /*for (var i = 0; i < result[1].length; i++) {
          if (tournamentPlayer.user._id.equals(result[1][i].user)) {
            row.player = responseBuilder.build(result[1][i], req);
            break;
          }
        }*/ 
        
        if ((!req.query.user ||(req.query.user && (String(req.query.user) !==String(req.user._id)))) && 
            (!teamPolicy.isGranted(req, tournamentPlayer.team)) &&
           (!tournamentPolicy.isGranted(req, tournamentPlayer.tournament))){
          delete row.firstName;
          delete row.lastName;
          delete row.email;
          delete row.birthday;
          delete row.gender;
          delete row.idType;
          delete row.idLast;  
        }
        
        return row;
      });
      paginator.renderResponse(createQuery(), response, res);
    });
};
 
exports.findPlayersByOtournamentTeam = function(req, res, next) {
  var populateOptions = {
      populate: {
        'players': {select: userCons.USER_TEAMATES_SELECT_FIELDS}, 
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS},
        'team': {select: oteamCons.TEAM_SELECT_FIELDS}
      
      }
    };
  searchTournamentPlayers(req, res, next, {team: req.params.teamId, tournament: req.params.tournamentId}, 'team  tournament', populateOptions); 
};

exports.findPlayerInOtournamentTeam = [
  middlewares.authentication,
  function(req, res, next) {
    OtournamentPlayer.findOne({team: req.params.teamId, tournament: req.params.tournamentId, user: req.params.playerUserId})
      .deepPopulate(playerPopulateOpts.paths, playerPopulateOpts.options)
      .exec()
      .then(function(otournamentPlayer) {
        if (!otournamentPlayer) {
          return res.status(404).sendMessage('not_found');
        }

        if (!(tournamentPolicy.isGranted(req) || teamPolicy.isGranted(req) || utils.equals(req.user._id, otournamentPlayer.user))) {
          return res.status(403).sendMessage('forbidden');
        }

        return res.status(200).send(otournamentPlayer);
      }, next);
  }
];
 
exports.searchPlayersByTournamentId = function(req, res, next) {
  var populateOptions = {
      populate: {
        // 'user': {select: userCons.USER_SELECT_FIELDS}, 
        'division':{select: otournamentCons.DIVISION_SELECT_FIELDS},
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS},
        'team': {select: oteamCons.TEAM_SELECT_FIELDS}
      
      }
    };
  searchTournamentPlayers(req, res, next, {tournament: req.params.tournamentId}, 'team tournament division', populateOptions); 
};
 
/**
 * get the current user info
 * 
 * @param {type} req
 * @param {type} res
 * @param {type} next
 * @returns {undefined}
 */
exports.getPlayedTournaments = function(req, res, next) {
  var populateOptions = {
      populate: {
        'user': {select: userCons.USER_SELECT_FIELDS}, 
        'division':{select: otournamentCons.DIVISION_SELECT_FIELDS},
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS},
        'team': {select: oteamCons.TEAM_SELECT_FIELDS}
      
      }
    };
  var q = {user: req.user._id};
  if (req.params.userId) {
    req.query.user = req.params.userId;
  }
  if (req.params.tournamentId) {
    req.query.tournament = req.params.tournamentId;
  }
  if (req.params.teamId) {
    req.query.team = req.params.teamId;
  } 
  searchTournamentPlayers(req, res, next, q, 'user team tournament division', populateOptions); 
};
 

exports.searchSignedPlayersByTournament = function(req, res, next) {
  var populateOptions = {
      populate: {
        // 'user': {select: userCons.USER_SELECT_FIELDS}, 
        'division':{select: otournamentCons.DIVISION_SELECT_FIELDS},
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS},
        'team': {select: oteamCons.TEAM_SELECT_FIELDS}
      
      }
    };
  var q = {};
  if (req.params.tournamentId)
    q.tournament = req.params.tournamentId;
  if (req.params.divisionId)
    q.division = req.params.divisionId;
  else if (req.query.divisionId)
    q.division = req.query.divisionId;
  
  if (req.params.teamId)
    q.team = req.params.teamId;
  else if (req.query.teamId)
    q.team = req.query.teamId; 
 
  searchTournamentPlayers(req, res, next, q, 'team tournament division', populateOptions); 
};

exports.removePlayer = [
  findTeamByOtournamentTeam,
  teamPolicy.isAllowed,
  findOtournamentPlayerByOtournamentTeam,
  prePlayerAddition,
  function(req, res, next) {
    if (!req.otournamentTeam.hasPlayer(req.oplayer.user)) {
      return res.status(400).sendMessage('player_not_part_of_team');
    }

    req.otournamentTeam.removePlayer(req.oplayer.user);
    // the player could be captain too
    req.otournamentTeam.removeCaptain(req.oplayer.user);
    Promise.all([req.otournamentPlayer.remove(), req.otournamentTeam.save()])
      .then(function() {
        res.status(204).send({});
        ProfileEvents.actionPerformed('otournamentteam', 'playerRemoved', req.otournamentTeam, req.user);
      }, next);
  }
];

exports.approvePlayers = [
  findTournamentByOtournamentTeam,
  tournamentPolicy.isAllowed,
  function(req, res, next) {
    req.otournamentTeam.playersApprovalStatus = true; 
    OtournamentPlayer.update({ tournament: req.otournament._id, team: req.otournamentTeam.team}, 
    { $set: { status: tournamentTeamCons.PLAYER_STATUS_ACTIVE }},  
    {multi: true},
    function(err){
      Promise.resolve(req.otournamentTeam.save())
      .then(function(otournamentTeam) {
        res.status(200).send(otournamentTeam);
        ProfileEvents.actionPerformed('otournamentteam', 'playersApproved', req.otournamentTeam, req.user);
      })
      .catch(next);

      // Send invitation message (internal)
      internalMessageSender.send(
        'oteam', // category
        'subject.division_players_approved', //subject
        path.resolve('modules/otournaments/server/templates/division-players-approved-message.server.view.html'),
      {
        otournamentTeam: req.otournamentTeam,
        baseUrl: config.app.site
      },
      req.user, // sender
      {language: req.user.getLang(), oteam: req.otournamentTeam.team}
    );

      Oteam.findOne({_id: req.otournamentTeam.team._id})
        .populate('managers')
        .populate('headCoach')
      .then(function(oteam) {
        oteam.managers.concat([oteam.headCoach]).forEach(function(receiver) {
          if (!receiver) return;
          mailer.send(
            'subject.division_players_approved',
            path.resolve('modules/otournaments/server/templates/division-players-approved-mail.server.view.html'),
            {
              otournamentTeam: req.otournamentTeam,
              receiver: receiver,
              baseUrl: config.app.site
            },
            receiver.email,
            {dualLang: false, language: receiver.language}
          );
        });
      });
    });
  }
];

exports.addCaptain = [
  middlewares.requiredFields(['captain'], 'body'),
  findTeamByOtournamentTeam,
  teamPolicy.isAllowed,
  function(req, res, next) {
    if (!utils.validateObjectId(req.body.captain)) {
      return res.status(400).sendMessage('oplayer_not_found');
    }
    oplayersController.findOne(req.body.captain, 400)(req, res, next);
  },
  function(req, res, next) {
    if (!req.otournamentTeam.hasPlayer(req.oplayer.user)) {
      return res.status(400).sendMessage('player_not_part_of_team');
    }
    if (req.otournamentTeam.hasCaptain(req.oplayer.user)) {
      return res.status(400).sendMessage('player_already_captain');
    }

    req.otournamentTeam.captains.push(req.oplayer.user);
    Promise.resolve(req.otournamentTeam.save())
      .then(function() {
        return OtournamentPlayer.findOne({user: req.oplayer.user, tournament: req.otournamentTeam.tournament});
      }).then(function(otournamentPlayer) {
        otournamentPlayer.role = 'captain';
        return otournamentPlayer.save();
      }).then(function(otournamentPlayer) {
        ProfileEvents.actionPerformed('otournamentteam', 'captainAdded', req.otournamentTeam, req.user);
        return res.status(200).send(req.otournamentTeam);
      }).catch(next);
  }
];

exports.removeCaptain = [
  findTeamByOtournamentTeam,
  teamPolicy.isAllowed,
  function(req, res, next) {
    if (!req.otournamentTeam.hasCaptain(req.oplayer.user)) {
      return res.status(400).sendMessage('player_not_captain');
    }

    req.otournamentTeam.removeCaptain(req.oplayer.user);
    Promise.resolve(req.otournamentTeam.save())
      .then(function() {
        return OtournamentPlayer.findOne({user: req.oplayer.user, tournament: req.otournamentTeam.tournament});
      }).then(function(otournamentPlayer) {
        otournamentPlayer.role = 'player';
        return otournamentPlayer.save();
      }).then(function(otournamentPlayer) {
        ProfileEvents.actionPerformed('otournamentteam', 'captainRemoved', req.otournamentTeam, req.user);
        return res.status(200).send(req.otournamentTeam);
      }).catch(next);
  }
];

exports.findCaptains = [
  teamOrTournamentAuthMiddleware,
  function(req, res, next) {
    req.query.user = req.otournamentTeam.captains;
    next();
  },
  oplayersController.search
];

exports.acceptTeamInsurance = [
  findTeamByOtournamentTeam,
  teamPolicy.isAllowed,
  function(req, res, next) {
    req.otournamentTeam.insuranceAcceptance = true;
    Promise.resolve(req.otournamentTeam.save())
      .then(function(otournamentTeam) {
        ProfileEvents.actionPerformed('otournamentteam', 'teamInsuranceAccepted', req.otournamentTeam, req.user);
        res.status(200).send(otournamentTeam);
      })
      .catch(next);
  }
];

var findPlayerByOtournamentPlayer = function(req, res, next) {
  // find oteam and add to req for policy to validate
  Promise.resolve(Oplayer.findOne({user: req.otournamentPlayer.user}).exec())
    .then(function(oplayer) {
      req.oplayer = oplayer;
      next();
    }).catch(next);
};

exports.acceptPlayerLiability = [
  findPlayerByOtournamentPlayer,
  playerPolicy.isAllowed,
  function(req, res, next) {
    req.otournamentPlayer.liabilityAcceptance = true;
    Promise.resolve(req.otournamentPlayer.save())
      .then(function(otournamentPlayer) {
        ProfileEvents.actionPerformed('otournamentteam', 'playerLiabilityAccepted', req.otournamentPlayer, req.user);
        res.status(200).send(otournamentPlayer);
      })
      .catch(next);
  }
];

exports.acceptPlayerInsurance = [
  findPlayerByOtournamentPlayer,
  playerPolicy.isAllowed,
  function(req, res, next) {
    req.otournamentPlayer.insuranceAcceptance = true;
    Promise.resolve(req.otournamentPlayer.save())
      .then(function(otournamentPlayer) {
        ProfileEvents.actionPerformed('otournamentteam', 'playerInsuranceAccepted', req.otournamentPlayer, req.user);
        res.status(200).send(otournamentPlayer);
      })
      .catch(next);
  }
];

exports.readGroups = [
  function(req, res, next) {
    OtournamentTeam.find({group: { $ne: null }, division: req.params.divisionId})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function(otournamentTeams) {
        var result = {};
        req.odivision.groups.forEach(function(group) {
          result[group] = [];
        });
        otournamentTeams.forEach(function(otournamentTeam) {
          result[otournamentTeam.group].push(otournamentTeam);
        });

        return res.status(200).send(result);
      }, next);
  }
];

exports.readGroupTeams = [
  function(req, res, next) {
    search(req, res, next, {division: req.params.divisionId, group: req.params.group});
  }
];

exports.selfUpdateTournamentPlayer = [ 
  function(req, res, next) {
    if ( !req.params.playerParticipationId)
      return res.status(404).sendMessage('eInvalidData');
    OtournamentPlayer.findOne({_id: req.params.playerParticipationId})
      .populate('team tournament')
      .exec()
      .then(function(otournamentPlayer) {
        if (!otournamentPlayer) {
          return res.status(404).sendMessage('not_found');
        }
        req.otournamentPlayer = otournamentPlayer;
        next();
      }, next);
  },
  function(req, res, next) {

      if (req.otournamentPlayer.status === tournamentTeamCons.PLAYER_STATUS_ACTIVE) {
          return res.status(403).sendMessage('forbidden');
      }

      if(tournamentPolicy.isGranted(req, req.otournamentPlayer.tournament)) {
          return next();
      }

      if(teamPolicy.isGranted(req, req.otournamentPlayer.team)) {
          return next();
      }

      if ( String(req.user._id) !== String(req.otournamentPlayer.user)) {
          return res.status(403).sendMessage('forbidden');
      }

  },
  function(req, res, next) {

    req.otournamentPlayer = _.extend(req.otournamentPlayer, inputfilterTournamentPlayer.filter(req.body));
    if (req.body.status === tournamentTeamCons.PLAYER_STATUS_SIGNED) {
      req.otournamentPlayer.status = tournamentTeamCons.PLAYER_STATUS_SIGNED;
    }
    next();
  },
  function(req, res, next) {
     
    req.otournamentPlayer.save()
      .then(function() { 
        return res.status(200).send(req.otournamentPlayer);
        //ProfileEvents.actionPerformed('otournamentplayer', 'updated', req.otournamentPlayer, req.user);
      }, next);
  }
];
