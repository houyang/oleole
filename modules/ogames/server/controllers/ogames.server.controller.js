'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Oteam = mongoose.model('Oteam'),
  Ogame = mongoose.model('Ogame'),
  Otmember = mongoose.model('Otmember'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  Location = mongoose.model('Location'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  _ = require('lodash'),
  path = require('path'),
  teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy')),
  tournamentPolicy = require(path.resolve('./modules/otournaments/server/policies/otournaments.server.policy')),
  gamePolicy = require(path.resolve('./modules/ogames/server/policies/ogames.server.policy')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  ogameCons = require('../models/ogame.server.constants'),
  oclubCons = require(path.resolve('./modules/oclubs/server/models/oclub.server.constants')),
  teamCons = require(path.resolve('./modules/oteams/server/models/oteam.server.constants')),
  playerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
  ocoachCons = require(path.resolve('./modules/ocoaches/server/models/ocoach.server.constants')),
  orefereeCons = require(path.resolve('./modules/oreferees/server/models/oreferee.server.constants')),
  gameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants')),
  tournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  oplayerController = require(path.resolve('./modules/oplayers/server/controllers/oplayers.server.controller')),
  ocoachController = require(path.resolve('./modules/ocoaches/server/controllers/ocoaches.server.controller')),
  orefereeController = require(path.resolve('./modules/oreferees/server/controllers/oreferees.server.controller')),
  HttpException = require(path.resolve('./modules/core/server/rest/http-exception')),
  inputfilter = require('../inputfilter/ogame.inputfilter'),
  resultInputfilter = require('../inputfilter/ogame-result.inputfilter'),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  responseBuilder = require(path.resolve('./modules/core/server/response-builders/aggregate-builder')),
  populateOpts = {
    paths: 'htCoaches gtCoaches homeTeam guestTeam startingTeam.guestTeam startingTeam.homeTeam substitutions.homeTeam.replaced substitutions.homeTeam.replacedBy substitutions.guestTeam.replaced substitutions.guestTeam.replacedBy goalRecords.player goalRecords.assistedBy redRecords.player yellowRecords.player, substitutions.replaced, substitutions.replacedBy htSignups htCheckins gtSignups gtCheckins htPlayers gtPlayers location tournament division field referees club sponsors',
    options: {
      populate: { 
        
        'referees': {select:userCons.USER_SELECT_FIELDS},
        'htPlayers': {select:userCons.USER_SELECT_FIELDS},
        'gtPlayers': {select:userCons.USER_SELECT_FIELDS},
        'htCoaches': {select:ocoachCons.COACH_SELECT_FIELDS},
        'gtCoaches': {select:ocoachCons.COACH_SELECT_FIELDS},
        'homeTeam': {select: teamCons.TEAM_SELECT_FIELDS},
        'guestTeam': {select: teamCons.TEAM_SELECT_FIELDS},
        'substitutions.homeTeam.replaced': {select: userCons.USER_SELECT_FIELDS},
        'substitutions.homeTeam.replacedBy': {select: userCons.USER_SELECT_FIELDS},
        'substitutions.guestTeam.replaced': {select: userCons.USER_SELECT_FIELDS},
        'substitutions.guestTeam.replacedBy': {select: userCons.USER_SELECT_FIELDS},
        'startingTeam.guestTeam': {select: userCons.USER_SELECT_FIELDS},
        'startingTeam.homeTeam': {select: userCons.USER_SELECT_FIELDS},
        'goalRecords.player': {select: userCons.USER_SELECT_FIELDS},
        'goalRecords.assistedBy': {select: userCons.USER_SELECT_FIELDS},
        'redRecords.player': {select: userCons.USER_SELECT_FIELDS},
        'yellowRecords.player': {select: userCons.USER_SELECT_FIELDS},
        'tournament':{select:tournamentCons.TOURNAMENT_SELECT_FIELDS},
        'division':{select:tournamentCons.DIVISION_SELECT_FIELDS},
        'sponsors': {select: sponsorCons.SPONSOR_SELECT_FIELDS},
        'club': {select: oclubCons.CLUB_SELECT_FIELDS}
      }
    }
  },
  Promise = require('promise');

exports.findOne = function(id, notFoundStatus) { 
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {
    if (!utils.validateObjectId(id)) {
      return res.status(notFoundStatus).sendMessage('ogame_not_found');
    }
    Ogame.findOne({_id: id})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function (ogame) { 
        if (!ogame) {
          return res.status(notFoundStatus).sendMessage('ogame_not_found');
        }
        
        req.ogame = ogame; 
        
        next();
      }, next);
  };
};

exports.findById = [
  function (req, res, next, id) {
    exports.findOne(id)(req, res, next);
  }
];

exports.ogameByID = function(req, res, next, id) {
  exports.findOne(id)(req, res, next);
};

exports.read = function (req, res, next) {
  var model;
  var ogame = req.ogame.toObject();
  var users = []; 
  if (gamePolicy.isGranted(req, ogame)){ 
    ogame.isGranted = true;
  }

  if (ogame.homeTeam && teamPolicy.isGranted(req, ogame.homeTeam)){
    ogame.homeTeam.isGranted = true; 
  }
  if (ogame.guestTeam && teamPolicy.isGranted(req, ogame.guestTeam)){
    ogame.guestTeam.isGranted = true;  
  }
        
  if(ogame.goalRecords) {
    ogame.goalRecords.forEach(function(goalRecord) {
      users.push(goalRecord.player);
      users.push(goalRecord.assistedBy);
    });
  }
  
  if(ogame.redRecords) {
    ogame.redRecords.forEach(function(redRecord) {
      users.push(redRecord.player);
    });
  }
  
  if(ogame.yellowRecords) {
    ogame.yellowRecords.forEach(function(yellowRecord) {
      users.push(yellowRecord.player);
    });
  }
  
  if(ogame.substitutions && ogame.substitutions.homeTeam) {
    ogame.substitutions.homeTeam.forEach(function(substitution) {
      users.push(substitution.replaced);
      users.push(substitution.replacedBy);
    });
  }
  
  if(ogame.substitutions && ogame.substitutions.guestTeam) {
    ogame.substitutions.guestTeam.forEach(function(substitution) {
      users.push(substitution.replaced);
      users.push(substitution.replacedBy);
    });
  }

  var query;
  if(ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
    query = OtournamentPlayer.find({tournament: ogame.tournament}).select('user jerseyNumber').where('user').in(users).lean();

  } else {
    query = Otmember.find().where('team').select('user jerseyNumber').in([ogame.homeTeam, ogame.guestTeam]).where('user').in(users).lean();
  }

  query.then(function(players) {
    players.forEach(function(player) {
      if(ogame.goalRecords) {
        ogame.goalRecords.forEach(function(goalRecord) {
          if(goalRecord.player && String(player.user) === String(goalRecord.player._id)) {
            goalRecord.player.jerseyNumber = player.jerseyNumber;
          }
          if(goalRecord.assistedBy && String(player.user) === String(goalRecord.assistedBy._id)) {
            goalRecord.assistedBy.jerseyNumber = player.jerseyNumber;
          }
        });
      }

      if(ogame.redRecords) {
        ogame.redRecords.forEach(function(redRecord) {
          if(redRecord.player && String(player.user) === String(redRecord.player._id)) {
            redRecord.player.jerseyNumber = player.jerseyNumber;
          }
        });
      }

      if(ogame.yellowRecords) {
        ogame.yellowRecords.forEach(function(yellowRecord) {
          if(yellowRecord.player && String(player.user) === String(yellowRecord.player._id)) {
            yellowRecord.player.jerseyNumber = player.jerseyNumber;
          }
        });
      }

      if(ogame.substitutions && ogame.substitutions.homeTeam) {
        ogame.substitutions.homeTeam.forEach(function(substitution) {
          if(substitution.replaced && String(player.user) === String(substitution.replaced._id)) {
            substitution.replaced.jerseyNumber = player.jerseyNumber;
          }
          if(substitution.replacedBy && String(player.user) === String(substitution.replacedBy._id)) {
            substitution.replacedBy.jerseyNumber = player.jerseyNumber;
          }
        });
      }

      if(ogame.substitutions && ogame.substitutions.guestTeam) {
        ogame.substitutions.guestTeam.forEach(function(substitution) {
          if(substitution.replaced && String(player.user) === String(substitution.replaced._id)) {
            substitution.replaced.jerseyNumber = player.jerseyNumber;
          }
          if(substitution.replacedBy && String(player.user) === String(substitution.replacedBy._id)) {
            substitution.replacedBy.jerseyNumber = player.jerseyNumber;
          }
        });
      }
    });

    return res.status(200).send(ogame);
  }).catch(next);
};

var createGame = function(ogame, req) {
  ogame.createdBy = req.user;
  ogame.owner = req.user;
  ogame.updatedBy = req.user;

  if (ogame.homeTeam && ogame.guestTeam && utils.equals(ogame.homeTeam, ogame.guestTeam)) {
    return Promise.reject(new HttpException(400, req.translate('game_opponents_must_be_different')));
  }

  return Promise.resolve(ogame.save());
};

var createMiddleware = function(req, res, next) {
  createGame(req.ogame, req).then(function(){
    res.status(201).send(req.ogame);
    ProfileEvents.actionPerformed('ogame', 'created', req.ogame, req.user);
  }).catch(next);
};

exports.create = [
  middlewares.authentication,
  middlewares.allowedRoles([userCons.ROLE_MANAGER]),
  function(req, res, next) {
    req.ogame = new Ogame(inputfilter.filter(req.body));
    if (!req.body.gameType) {
      req.ogame.gameType = gameCons.TYPE_PICKUP;
    }
    next();
  },
  createMiddleware
];

var createTournamentGame = function(req, ogameBody) {
  if (ogameBody.gameType && !(ogameBody.gameType === gameCons.TYPE_TOURNAMENT || ogameBody.gameType === gameCons.TYPE_LEAGUE)) {
    throw new HttpException(400, req.translate('tournament_game_types_error'));
  }
  var ogame = new Ogame(inputfilter.filter(ogameBody));
  if (!ogameBody.gameType) {
    ogame.gameType = gameCons.TYPE_TOURNAMENT;
  }

  ogame.division = req.odivision;
  ogame.tournament = req.otournament;

  return ogame;
};

exports.createTournamentGame = [
  middlewares.authentication,
  middlewares.allowedRoles([userCons.ROLE_DIRECTOR]),
  tournamentPolicy.isAllowed,
  function(req, res, next) {
    if (!Array.isArray(req.body)) {
      req.ogame = createTournamentGame(req, req.body);
      return next();
    }

    var rejectGame = function(ogame, err) {
      // create an error object
      if (typeof err === 'string') err = {message: err};
      return {ogame: ogame, valid: false, messages: errorHandler.getErrorMessages(err).map(function(message) {
        return req.translate(message);
      })};
    };

    var resolveGame = function(ogame, homeTeam, guestTeam) {
      return responseBuilder.build(ogame, req)
        .then(function(ogame) {
          if (homeTeam) ogame.homeTeam = responseBuilder.build(homeTeam, req);
          if (guestTeam) ogame.guestTeam = responseBuilder.build(guestTeam, req);

          return {ogame: ogame, valid: true};
        });
    };

    var findTeamInTournament = function(team) {
      if (!team) {
        return Promise.resolve(null);
      }

      var oteamQuery = Oteam.find();

      if (utils.validateObjectId(team)) {
        oteamQuery.where({_id: team});
      } else {
        team = team.trim();
        oteamQuery.or([
          {'name': team},
          {'shortName': team}
        ]);
      }

      return oteamQuery.exec().then(function(oteams) {
        if (!oteams.length) return Promise.reject('oteam_not_found');

        var ids = oteams.map(function(oteam) {
          return oteam._id;
        });

        return OtournamentTeam.find({team: {$in: ids}, division: req.odivision._id})
          .exec()
          .then(function(otournamentTeams) {
            if (!otournamentTeams.length) return Promise.reject('otournament_team_not_found');

            if (otournamentTeams.length > 1) return Promise.reject('bulk_add.multiple_team_found');

            for (var i = 0; i < oteams.length; i++) {
              if (oteams[i]._id.equals(otournamentTeams[0].team)) return oteams[i];
            }
          });
      });
    };

    return Promise.all(req.body.map(function(row) {
      var ogame;
      if (Array.isArray(row)) {
        ogame = {
          title: row[0],
          startDate: new Date(row[1]),
          homeTeam: row[2],
          guestTeam: row[3]
        };

      } else {
        ogame = row;
      }

      return Promise.all([findTeamInTournament(ogame.homeTeam), findTeamInTournament(ogame.guestTeam)])
        .then(function(results) {
          ogame.homeTeam = results[0];
          ogame.guestTeam = results[1];

          try {
            ogame = createTournamentGame(req, ogame);
          } catch(err) {
            return Promise.reject(err);
          }

          return Promise.all([createGame(ogame, req), results[0], results[1]]);
        }).then(function(results) {
          return resolveGame(results[0], results[1], results[2]);
        }).catch(function(err) {
          if (utils.isCoreError(err)) return Promise.reject(err);

          return rejectGame(ogame, err);
        });
    })).then(function(result) {
      res.status(200).send(result);
    }).catch(next);
  },
  function(req, res, next) {
    if (!Array.isArray(req.body)) {
      return createMiddleware(req, res, next);
    }
  }

];

var update = function(req, res, next) {
  req.ogame.updatedBy = req.user;

  Promise.resolve(req.ogame.save())
    .then(function() {
      res.status(200).send(req.ogame);
      next();
    }).catch(next);
};
//TODO: privilege: owner or tournament directors
exports.update = [
  function (req, res, next) {
    _.extend(req.ogame, inputfilter.filter(req.body));
    next();
  },
  update,
    function(req, res, next) {
      ProfileEvents.actionPerformed('ogame', 'updated', req.ogame, req.user);
    }
];

exports.complete = [
  gamePolicy.isAllowed,
  function (req, res, next) {
    if(req.ogame.status === gameCons.GAME_COMPLETED) {
      return res.status(400).sendMessage('ogame.already_completed');
    }
    _.extend(req.ogame, resultInputfilter.filter(req.body));
    req.ogame.status = gameCons.GAME_COMPLETED;
    next();
  },
  update,
  function(req, res, next) {
    ProfileEvents.actionPerformed('ogame', 'completed', req.ogame, req.user);
  }
];

exports.cancel = [
  gamePolicy.isAllowed,
  function (req, res, next) {
    if(req.ogame.status === gameCons.GAME_CANCELLED) {
      return res.status(400).sendMessage('ogame.already_cancelled');
    }
    req.ogame.status = gameCons.GAME_CANCELLED;
    next();
  },
  update,
  function(req, res, next) {
    ProfileEvents.actionPerformed('ogame', 'cancelled', req.ogame, req.user);
  }
];
exports.remove = function(req, res, next) {
  if ( req.ogame.status === gameCons.GAME_COMPLETED)
   return res.status(403).sendMessage('forbidden');
 
  req.ogame.remove(function(err) {
    if (err) return next(err);
    res.status(204).send({});
    ProfileEvents.actionPerformed('ogame', 'removed', req.ogame, req.user);
  });
};



exports.signup = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_PLAYER),
  middlewares.requiredFields(['team']),
  middlewares.authorization(function(req) { 
    return utils.equals(req.ogame.homeTeam, req.body.team) || utils.equals(req.ogame.guestTeam, req.body.team);
  }),
  function (req, res, next) {
    var p;

    if (req.ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
      p = OtournamentPlayer.findOne({user: req.user._id, team: req.body.team, tournament: req.ogame.tournament});
    } else {
      p = Otmember.findOne({team: req.body.team, user: req.user._id, status: otmemberCons.STATUS_ACTIVE});
    }

    p.then(function(exists) {
      if (!exists) {
        return res.status(400).sendMessage('player_not_part_of_team');
      }
      next();
    });
  }, 
  function (req, res, next){ 
    if (utils.equals(req.ogame.homeTeam, req.body.team)) {
      req.ogame.htSignups.push(req.user);
    } else {
      req.ogame.gtSignups.push(req.user);
    }
    Promise.resolve(req.ogame.save())
      .then(function() {
        res.status(200).sendMessage('signup_complete');
        ProfileEvents.actionPerformed('ogame', 'signup', req.ogame, req.user);
      }).catch(next);
  }
];

exports.signout = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_PLAYER),
  function (req, res, next) {
    if (!req.ogame.has('htSignups', req.user) && !req.ogame.has('gtSignups', req.user)) {
      return res.status(400).sendMessage('not_signed_yet');
    }

    req.ogame.update({$pull: {htSignups: req.user._id, gtSignups: req.user._id}}, function() {
      res.status(200).sendMessage('signout_complete');
      ProfileEvents.actionPerformed('ogame', 'signout', req.ogame, req.user);
    });
  }
];

var checkIn = [
  middlewares.authentication,
  middlewares.allowedRoles([userCons.ROLE_PLAYER, userCons.ROLE_MANAGER, userCons.ROLE_REFEREE]),
  middlewares.requiredFields(['player', 'team']),
  middlewares.authorization(function(req) {
    if (req.ogame.homeTeam && String(req.ogame.homeTeam._id) === req.body.team) {
      req.homeTeam = true;
    } else if(req.ogame.guestTeam && String(req.ogame.guestTeam._id) === req.body.team) {
      req.guestTeam = true;
    } else {
      return false;
    }

    if (req.ogame.gameType !== ogameCons.TYPE_TOURNAMENT) {
      return true;
    }

    // ogame type is tournament
    // check if user is referee

    if (req.user.roles.indexOf(userCons.ROLE_REFEREE) === -1) {
      return false;
    }

    return utils.isUserInList(req.user._id, req.ogame.referees);
  }),
  middlewares.authorization(function(req) {
    if (req.ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
      return true;
    }

    // disallow referee to signin players in non-tournament games
    if (req.user.roles.indexOf(userCons.ROLE_REFEREE) > -1) {
      return false;
    }

    // ogame type is not tournament

    // player can checkin himself
    //@todo check if player is associated with the team or tournament
    if (req.user.roles.indexOf(userCons.ROLE_PLAYER) > -1 && req.body.player === String(req.user._id)) {
      return Otmember.findOne({user: req.user._id, team: req.body.team, status: otmemberCons.STATUS_ACTIVE});
    }

    if (req.ogame.homeTeam) {
      return utils.isUserInList(req.user._id, req.ogame.homeTeam.managers);
    }
    if (req.ogame.guestTeam) {
      return utils.isUserInList(req.user._id, req.ogame.guestTeam.managers);
    }
    return false;
  })
];

exports.checkIn = checkIn.concat([
  function (req, res, next) {
    var field = req.homeTeam ? 'htCheckins' : 'gtCheckins';
    if (!req.ogame.has(field, req.body.player)) {
      req.ogame[field].push(req.body.player);
    }
    req.ogame.save()
      .then(function() {
        res.status(200).sendMessage('checkin_complete');
        ProfileEvents.actionPerformed('ogame', 'checkedIn', req.ogame, req.user);
      }, next);
  }
]);

exports.checkOut = checkIn.concat([
  function (req, res, next) {
    var field = req.homeTeam ? 'htCheckins' : 'gtCheckins';
    if (!req.ogame.has(field, req.body.player)) {
      return res.status(400).sendMessage('not_checked_in_yet');
    }
    req.ogame.removeFromArray(field, req.body.player);
    req.ogame.save()
      .then(function() {
        res.status(200).sendMessage('checkout_complete');
        ProfileEvents.actionPerformed('ogame', 'checkedOut', req.ogame, req.user);
      }, next);
  }
]);

var _search = function(req, res, next) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Ogame.find();

    var queryObject = {query: query};
    if(req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      //TODO: subdocuments
      query.or([
        {'homeTeam.name':{'$regex':keywords, '$options':'i'}},
        {'guestTeam.name':{'$regex':keywords, '$options':'i'}}, 
        {'tournament.title': {'$regex':keywords, '$options':'i'}}, 
        {'field.name': {'$regex':keywords, '$options':'i'}}, 
        {'title': {'$regex':keywords, '$options':'i'}},
        {'statement': {'$regex':keywords, '$options':'i'}},
        {'description': {'$regex':keywords, '$options':'i'}}
      ]);
    } 
    if (req.query.id) {
      if (typeof req.query.id === 'string') {
        query.in('_id', req.query.id.split(','));
      } else {
        query.in('_id', req.query.id);
      }
    }
    if (req.query.tournament) { 
      query.where({tournament: req.query.tournament}); 
    }
    if (req.query.owner) { 
      query.where({owner: req.query.owner}); 
    }
    if (req.query.referee) { 
      query.where({referees:req.query.referee}); 
    } 
    if (req.query.division) { 
      query.where({division: req.query.division}); 
    }
    if (req.query.team) {
      query.or([
       {'homeTeam': req.query.team},
       {'guestTeam': req.query.team}
     ]);  
    } 
    
    if (req.query.club) { 
      query.or([
       {'homeTeam': {'club': req.query.club}},
       {'guestTeam':{'club': req.query.club}}
     ]);  
    } 
    
    if (req.query.coach) {
      query.or([
       {'gtCoaches': req.query.coach},
       {'htCoaches': req.query.coach}
     ]);  
    } 
    if (req.query.player) {
      query.or([
       {'htCheckins': req.query.user},
       {'gtCheckins': req.query.user},
       {'htSignups': req.query.user},
       {'gtSignups': req.query.user},
       {'gtPlayers': req.query.user},
       {'htPlayers': req.query.user}
     ]);  
    } 

    return Promise.resolve(queryObject);
  };

  var countQuery;
  createQuery().then(function(queryObj){
    countQuery = Ogame.find(queryObj.query.getQuery());
    var paginationQuery = paginator.createPaginationQuery(queryObj.query);
    return paginationQuery.sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdAt')
      .populate(populateOpts.paths).exec();
  }).then(function(ogames){
    paginator.renderResponse(countQuery, ogames, res);
  }).catch(next);
};

/**
 * search games
 * @param {type} req
 * @param {type} res
 * @param {type} next
 * @returns paged result
 */
exports.search = function (req, res, next) {
  if (!req.query) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  return _search(req, res, next);

};

exports.gamesByTeam = function (req, res, next) {
  if(!req.params.teamId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.team = req.params.teamId; 
  return _search(req, res, next);
};
exports.gamesByClub = function (req, res, next) {
  //TODO
  return _search(req, res, next);
};
exports.gamesByTournament = function (req, res, next) {
 
  if(!req.params.tournamentId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.tournament = req.params.tournamentId;
  
  return _search(req, res, next);
};

exports.gamesByTournameDivision = function (req, res, next) {
 
  if(!req.params.divisionId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.division = req.params.divisionId;
  return _search(req, res, next);
};
var _getInitialTeamStanding = function(oteam){
  var teamStanding = {
      _id: oteam._id, 
      name: oteam.name,
      shortName: oteam.shortName,
      code: oteam.code,
      imagePath:oteam.imagePath,reviewCount: 0,
      memberCount: oteam.memberCount,
      redCount: 0,
      yellowCount: 0,
      gameCount: 0,
      goalCount: 0,
      lossGoalCount: 0,
      lossCount: 0,
      winCount: 0,
      tieCount: 0,
      score: 0,
      rankingScore:0,
      group:null,
      rank: null
    };
  return teamStanding;
};
var _getTeamGroupStandings = function(ogames){
  var oteamStandings = [];
  if (!ogames || ogames.length === 0){
    return oteamStandings;
  }
  var teamIdTeamStandingMaps = {};
  var homeTeamStanding = null;
  var guestTeamStanding = null;
  ogames.forEach(function(ogame){ 
    homeTeamStanding = teamIdTeamStandingMaps[ogame.homeTeam._id];
    if (!homeTeamStanding) {
      homeTeamStanding = _getInitialTeamStanding(ogame.homeTeam);
      teamIdTeamStandingMaps[ogame.homeTeam._id] = homeTeamStanding;
    }
    guestTeamStanding = teamIdTeamStandingMaps[ogame.guestTeam._id];
    if (!guestTeamStanding) {
      guestTeamStanding = _getInitialTeamStanding(ogame.guestTeam);
      teamIdTeamStandingMaps[ogame.guestTeam._id] = guestTeamStanding;
    }
    //gameCount
    homeTeamStanding.gameCount++;
    guestTeamStanding.gameCount++;
    homeTeamStanding.group = ogame.group;
    guestTeamStanding.group = ogame.group;
    //yellowcards
    ogame.yellowRecords.forEach(function(record){
      if (record.team === gameCons.TEAM_HOME){
        homeTeamStanding.yellowCount++;
      } 
      else if (record.team === gameCons.TEAM_GUEST){
        guestTeamStanding.yellowCount++;
      } 
    });
    //redcards
    ogame.redRecords.forEach(function(record){
      if (record.team === gameCons.TEAM_HOME){
        homeTeamStanding.redCount++;
      } 
      else if (record.team === gameCons.TEAM_GUEST){
        guestTeamStanding.redCount++;
      } 
    });
    //goalCount
    homeTeamStanding.goalCount += ogame.homeTeamScore; 
    guestTeamStanding.goalCount += ogame.guestTeamScore;
    
    //lossGoalCount
    homeTeamStanding.lossGoalCount += ogame.guestTeamScore; 
    guestTeamStanding.lossGoalCount += ogame.homeTeamScore; 
    if (ogame.homeTeamScore > ogame.guestTeamScore) {
      homeTeamStanding.winCount++;
      guestTeamStanding.lossCount++;
      
    }
    else if (ogame.homeTeamScore < ogame.guestTeamScore) {
      homeTeamStanding.lossCount++;
      guestTeamStanding.winCount++;
    }
    else {
      homeTeamStanding.tieCount++;
      guestTeamStanding.tieCount++;
    } 
    homeTeamStanding.score += ogame.homeTeamPoint;
    guestTeamStanding.score += ogame.guestTeamPoint;
      
  });
  var teamStanding = null;
  var groupTeamStandings = [];
  for (var id in teamIdTeamStandingMaps){
    teamStanding = teamIdTeamStandingMaps[id]; 
    teamStanding.goalDifference = teamStanding.goalCount - teamStanding.lossGoalCount;
    teamStanding.rankingScore = 1000000* teamStanding.score +
          10000 * (teamStanding.goalCount - teamStanding.lossGoalCount) +
          100 * (teamStanding.goalCount ) +
           (teamStanding.winCount );
    groupTeamStandings = oteamStandings[teamStanding.group];
    if (!groupTeamStandings){
      groupTeamStandings = [];
      oteamStandings[teamStanding.group] = groupTeamStandings;
    }
    groupTeamStandings.push(teamStanding);
    
  } 
  var groupCount = 0;
  var groups = [];
  for (var group in oteamStandings) {
    groupCount++;
    groups.push(group);
    groupTeamStandings = oteamStandings[group];
    groupTeamStandings.sort(function(t1, t2) {return t2.rankingScore - t1.rankingScore;});
    
    for (var i = 0; i < groupTeamStandings.length; i++) {
      if (i > 0 && groupTeamStandings[i].rankingScore === groupTeamStandings[i - 1].rankingScore) {
        //TODO: check the games between two teams
        groupTeamStandings[i].rank = groupTeamStandings[i - 1].rank; //same rank
      }
      else
        groupTeamStandings[i].rank = i + 1;
    }
    oteamStandings.push({group:group, teams: groupTeamStandings});
  }  
  return oteamStandings;
  
};
var _getEliminationRankingScore = function (gameRound) {
  var base = 256;
  var ratio = 1000000;
  var score = 0;
  if (!gameRound)
    return ratio* base/256;
  switch (gameRound){
    case gameCons.GAME_ROUND_128:
      score = ratio* base/128;
      break;
    case gameCons.GAME_ROUND_64:
      score = ratio* base/64;
      break;
    case gameCons.GAME_ROUND_32:
      score = ratio* base/32;
      break;
    case gameCons.GAME_ROUND_16:
      score = ratio* base/16;
      break;
    case gameCons.GAME_ROUND_8:
      score = ratio* base/8;
      break;
    case gameCons.GAME_ROUND_4:
      score = ratio* base/4;
      break;
    case gameCons.GAME_ROUND_2:
      score = ratio* base/2;
      break;
    case gameCons.GAME_ROUND_1:
      score = ratio* base;
      break;
    default: 
      score = ratio* base/256;
      break;
  }
  return score;
};
 
var _getGameRankingScores = function(odivision, ogame){
  var homeTeamRankingScore = 0;
  var guestTeamRankingScore = 0;
  homeTeamRankingScore = 1000000* ogame.homeTeamPoint +
          10000 * (ogame.homeTeamScore - ogame.guestTeamScore) +
          100 * (ogame.homeTeamScore ) +
           (ogame.homeTeamScore > ogame.guestTeamScore ? 1: 0);
  guestTeamRankingScore = 1000000* ogame.guestTeamPoint +
      10000 * (ogame.guestTeamScore - ogame.homeTeamScore) +
      100 * (ogame.guestTeamScore ) +
       (ogame.guestTeamScore > ogame.homeTeamScore ? 1: 0);
   
  switch (odivision.scheduleType){
    case tournamentCons.TOURNAMENT_ROUND_ROBIN:
    case tournamentCons.TOURNAMENT_2ROUND_ROBIN:
      
      break;
    case tournamentCons.TOURNAMENT_SINGLE_ELIM:
      if (ogame.gameRound === gameCons.GAME_ROUND_CONSOLIDATION) {
        //not major factor for overall standing
        homeTeamRankingScore = homeTeamRankingScore/1000;
        guestTeamRankingScore = guestTeamRankingScore/1000;
      }
      else {
        if (ogame.guestTeamScore > ogame.homeTeamScore)
          guestTeamRankingScore = _getEliminationRankingScore(ogame.gameRound);
        else
          homeTeamRankingScore = _getEliminationRankingScore(ogame.gameRound);
      }
      break;
    case tournamentCons.TOURNAMENT_GROUP_PLAYOFF:
      if (!ogame.gameRound || ogame.gameRound === gameCons.GAME_ROUND_GROUP ||ogame.group ) {
        //not major factor for overall standing
        homeTeamRankingScore = homeTeamRankingScore/100000000;
        guestTeamRankingScore = guestTeamRankingScore/100000000;
      }
      else {
        if (ogame.gameRound === gameCons.GAME_ROUND_CONSOLIDATION) {
          //not major factor for overall standing
          homeTeamRankingScore = homeTeamRankingScore/1000;
          guestTeamRankingScore = guestTeamRankingScore/1000;
        }
        else {
          if (ogame.guestTeamScore > ogame.homeTeamScore){
            guestTeamRankingScore = _getEliminationRankingScore(ogame.gameRound);
            homeTeamRankingScore = guestTeamRankingScore/1000;
          }
          else {
            homeTeamRankingScore = _getEliminationRankingScore(ogame.gameRound);
            guestTeamRankingScore = homeTeamRankingScore/1000;
          }
        }
      }
      break;
    default:
      break;
  }
  return {H:homeTeamRankingScore, G:guestTeamRankingScore};
};

var _getTeamStandings = function(ogames){
  var oteamStandings = [];
  if (!ogames || ogames.length === 0){
    return oteamStandings;
  }
  var teamIdTeamStandingMaps = {};
  var homeTeamStanding = null;
  var guestTeamStanding = null;
  var division = null;
  ogames.forEach(function(ogame){ 
    division = ogame.division;
    homeTeamStanding = teamIdTeamStandingMaps[ogame.homeTeam._id];
    if (!homeTeamStanding) {
      homeTeamStanding = _getInitialTeamStanding(ogame.homeTeam);
      homeTeamStanding.rankingScore = 0;
      teamIdTeamStandingMaps[ogame.homeTeam._id] = homeTeamStanding;
    }
    guestTeamStanding = teamIdTeamStandingMaps[ogame.guestTeam._id];
    if (!guestTeamStanding) {
      guestTeamStanding = _getInitialTeamStanding(ogame.guestTeam);
      guestTeamStanding.rankingScore = 0;
      teamIdTeamStandingMaps[ogame.guestTeam._id] = guestTeamStanding;
    }
    //gameCount
    homeTeamStanding.gameCount++;
    guestTeamStanding.gameCount++; 
    //yellowcards
    ogame.yellowRecords.forEach(function(record){
      if (record.team === gameCons.TEAM_HOME){
        homeTeamStanding.yellowCount++;
      } 
      else if (record.team === gameCons.TEAM_GUEST){
        guestTeamStanding.yellowCount++;
      } 
    });
    //redcards
    ogame.redRecords.forEach(function(record){
      if (record.team === gameCons.TEAM_HOME){
        homeTeamStanding.redCount++;
      } 
      else if (record.team === gameCons.TEAM_GUEST){
        guestTeamStanding.redCount++;
      } 
    });
    //goalCount
    homeTeamStanding.goalCount += ogame.homeTeamScore; 
    guestTeamStanding.goalCount += ogame.guestTeamScore;
    
    //lossGoalCount
    homeTeamStanding.lossGoalCount += ogame.guestTeamScore; 
    guestTeamStanding.lossGoalCount += ogame.homeTeamScore; 
    if (ogame.homeTeamScore > ogame.guestTeamScore) {
      homeTeamStanding.winCount++;
      guestTeamStanding.lossCount++;
      
    }
    else if (ogame.homeTeamScore < ogame.guestTeamScore) {
      homeTeamStanding.lossCount++;
      guestTeamStanding.winCount++;
    }
    else {
      homeTeamStanding.tieCount++;
      guestTeamStanding.tieCount++;
    } 
    homeTeamStanding.score += ogame.homeTeamPoint;
    guestTeamStanding.score += ogame.guestTeamPoint;
    
    var gameRankingScore = _getGameRankingScores(division, ogame);
    
    homeTeamStanding.rankingScore += gameRankingScore.H;
    guestTeamStanding.rankingScore += gameRankingScore.G;
     
  });
  var teamStanding = null; 
  for (var id in teamIdTeamStandingMaps){
    teamStanding = teamIdTeamStandingMaps[id]; 
     
     
    oteamStandings.push(teamStanding);
    
  } 
  oteamStandings.sort(function(t1, t2) {return t2.rankingScore - t1.rankingScore;});
  var currentRankings = 0;
  for (var i = 0; i < oteamStandings.length; i++) { 
    if (i > 0 && oteamStandings[i].rankingScore === oteamStandings[i - 1].rankingScore) {
      //TODO: check the games between two teams
      oteamStandings[i].rank = oteamStandings[i - 1].rank; //same rank
    }
    else
      oteamStandings[i].rank = ++currentRankings;
  }
   
  return oteamStandings;
  
};

exports.teamGroupStandingsByTournameDivision = function (req, res, next) {
 
  if(!req.params.divisionId && !req.params.tournamentId )
    return res.status(400).send({message: 'invalid_req_data'});
  var q = { status:gameCons.GAME_COMPLETED, group:{ $ne : null}};
  if(req.params.divisionId) {
    q.division = req.params.divisionId;
  }
  else {
    q.tournament = req.params.tournamentId;
  }
  Ogame.find(q)
    .populate(populateOpts.paths)
    .exec(function (err, ogames) {
      if(!err){
        var teamStandings = _getTeamGroupStandings(ogames);
        return res.jsonp({limit: teamStandings.length, total: teamStandings.length, data: teamStandings});
      }
      else {
        console.log(err);
        return res.status(400).send({message: 'invalid_req_data'});
      }
    });  
};

exports.calculateTeamStandings = function (req, res, cb) {
 
  if(!req.params.divisionId && !req.params.tournamentId )
    return res.status(400).send({message: 'invalid_req_data'});
  var q = { status:gameCons.GAME_COMPLETED};//, group:null};
  if(req.params.divisionId) {
    q.division = req.params.divisionId;
  }
  else {
    q.tournament = req.params.tournamentId;
  }
  Ogame.find(q)
    .populate(populateOpts.paths)
    .exec(function (err, ogames) {
      if(!err){
        var teamStandings = _getTeamStandings(ogames);
        req.teamStandings = teamStandings;
        if (cb)
          cb();
        
      }
      else {
        console.log(err);
        return res.status(400).send({message: 'invalid_req_data'});
      }
    }); 
     
 
};

exports.teamStandingsByTournameDivision = function (req, res, next) {
  return exports.calculateTeamStandings(req, res, function(){
    return res.jsonp({limit: req.teamStandings.length, total: req.teamStandings.length, data: req.teamStandings});
  });  
};
   
exports.gamesByCoach = function (req, res, next) {
 
  if(!req.params.coachId || !req.ocoach || !req.ocoach.user || !req.ocoach.user._id)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.coach = req.ocoach.user._id;
  return _search(req, res, next);
};
exports.gamesByCoachUser = function (req, res, next) {
 
  if(!req.params.userId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.coach = req.params.userId;
  return _search(req, res, next);
};

exports.gamesByPlayer = function (req, res, next) {
  if(!req.params.playerId || !req.oplayer || !req.oplayer.user || !req.oplayer.user._id)
    return res.status(400).send({message: 'invalid_req_data'});
  oplayerController.findById(req.params.playerId);
  req.query.player = req.oplayer.user._id;
  return _search(req, res, next);
};

exports.gamesByPlayerUser = function (req, res, next) {
  if(!req.params.userId )
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.player = req.params.userId;
  return _search(req, res, next);
};

exports.gamesByReferee = function (req, res, next) {
 
  if(!req.params.refereeId|| !req.oreferee || !req.oreferee.user || !req.oreferee.user._id)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.referee = req.oreferee.user._id;
  return _search(req, res, next);
};

exports.gamesByRefereeUser = function (req, res, next) {
 
  if(!req.params.userId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.referee = req.params.userId;
  return _search(req, res, next);
};

exports.gamesByOwner = function (req, res, next) {
 
  if(!req.params.userId )
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.owner = req.params.userId;
  return _search(req, res, next);
};

exports.gamesByClub = function (req, res, next) {
 
  if(!req.params.clubId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.club = req.params.clubId;
  return _search(req, res, next);
};

var teamFromSymbol = function(symbol, ogame) {
  if (symbol === ogameCons.TEAM_HOME) {
    return ogame.homeTeam;
  }

  if (symbol === ogameCons.TEAM_GUEST) {
    return ogame.guestTeam;
  }

  throw new HttpException(400, 'Invalid team symbol');
};

var teamGameDetailFromOgame = function(req) {
  var ogame = req.ogame.toResponseObject(req, false); 
  var field = req.params.teamSymbol === ogameCons.TEAM_HOME ? 'homeTeam' : 'guestTeam';
  return {
    gameId: ogame._id,
    team: responseBuilder.build(req.ogame[field], req),
    players: (field === 'homeTeam' ? ogame.htPlayers: ogame.gtPlayers) || [],
    startingTeam: ogame.startingTeam[field] || [],
    substitutions: ogame.substitutions[field] || [],
    formation: ogame.formation ? ogame.formation[field] : undefined,
    comments: ogame.comments[field] || [],
    teamSymbol: req.params.teamSymbol
  };
};

exports.teamGameDetail = [
  function(req, res, next) {
    req.oteam = teamFromSymbol(req.params.teamSymbol, req.ogame);
    next();
  },
  function(req, res, next) {
    if (gamePolicy.isGranted(req, req.ogame) ||
        teamPolicy.isGranted(req, req.oteam))
    next();
  },
  function(req, res) {
    res.status(200).send(teamGameDetailFromOgame(req));
  }
];

exports.updateTeamGameDetail = [
  function(req, res, next) {
    req.oteam = teamFromSymbol(req.params.teamSymbol, req.ogame);
    next();
  },
  function(req, res, next) { 
    
    if (gamePolicy.isGranted(req, req.ogame) ||
        teamPolicy.isGranted(req, req.oteam)){ 
      next();
    }
    else {
      return res.status(403).sendMessage('forbidden');
    }
  },
  function(req, res, next) {
    var field = req.params.teamSymbol === ogameCons.TEAM_HOME ? 'homeTeam' : 'guestTeam';
    ['startingTeam', 'substitutions', 'formation', 'comments'].forEach(function(prop) {
      if (req.body[prop]) req.ogame[prop][field] = req.body[prop];
    });

    if (field === 'homeTeam' && req.body.players) {
      req.ogame.htPlayers = req.body.players;
    } else if(field === 'guestTeam' && req.body.players) {
      req.ogame.gtPlayers = req.body.players;
    }
    req.ogame.save()
      .then(function() {
        res.status(200).send(teamGameDetailFromOgame(req));
      }, next);

  }
];
