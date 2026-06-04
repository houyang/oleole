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
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  oclubCons = require(path.resolve('./modules/oclubs/server/models/oclub.server.constants')),
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  inputfilter = require('../inputfilter/oteam.inputfilter'),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  dependentsFinder = require(path.resolve('./modules/core/server/services/dependents-finder.service')),
  populateOpts = {
    paths: 'headCoach coaches createdBy captains managers club address sponsors homeField',
    options: {
      populate: {
        'headCoach': {select: userCons.USER_SELECT_FIELDS},
        'coaches': {select: userCons.USER_SELECT_FIELDS},
        'createdBy': {select: userCons.USER_SELECT_FIELDS},
        'captains': {select: userCons.USER_SELECT_FIELDS}, 
        'managers': {select: userCons.USER_SELECT_FIELDS}, 
        'club': {select: oclubCons.CLUB_SELECT_FIELDS},
        'sponsors': {select: sponsorCons.SPONSOR_SELECT_FIELDS},
        'homeField': {select: sponsorCons.HOME_FIELD_SELECT_FIELDS}
      }
    }
  },
locationCtrl = require(path.resolve('./modules/locations/server/controllers/locations.server.controller')),
  Promise = require('promise');

exports.findOne = function(q, notFoundStatus) {
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {

    Oteam.findOne(q)
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function (oteam) {
        if (!oteam) {
          return res.status(notFoundStatus).sendMessage('oteam_not_found');
        }
        req.oteam = oteam;
        next();
      }, next);
  };
};

exports.findOneById = function(id, notFoundStatus) {
  return exports.findOne({_id: id}, notFoundStatus);
};

exports.findById = [
  middlewares.validateObjectId(),
  function (req, res, next, id) {
    exports.findOne({_id: id})(req, res, next);
  }
];

exports.oteamByID = function(req, res, next, id) {
  exports.findOneById(id)(req, res, next);
};

exports.oteamByCode = function(req, res, next, code) {
  exports.findOne({code: code})(req, res, next);
};

exports.read = function (req, res) {
  return res.status(200).send(req.oteam);
};

exports.create = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_MANAGER),
  function (req, res, next) {
    var oteam = new Oteam(inputfilter.filter(req.body));
    oteam.createdBy = req.user; 
    if (!oteam.code) {
      oteam.code = oteam.name.trim().split(' ').join('_');
    }
    Oteam.findUniqueCode(oteam.code, null, function(err, availableCode){
      if(err) return next(err);
      oteam.code = availableCode; 
      var saveAddress = function () {
        if (!req.body.address)
          return Promise.resolve();

        oteam.address = new Location(req.body.address);
        oteam.address.owner = 'oteam';

        return Promise.resolve(oteam.address.save());
      };
      if (!oteam.managers) {
        oteam.managers = [];
      }
      oteam.managers.push(req.user._id);
      saveAddress()
        .then(function () {
          return oteam.save();
        }).then(function () {
        res.status(201).send(oteam);
        req.oteam = oteam; 
        ProfileEvents.actionPerformed('oteam', 'created', oteam, req.user);
      }).catch(next);
    });
  }
];

exports.update = [
  middlewares.authentication,
  function (req, res, next) { 
    var oteam = _.extend(req.oteam, inputfilter.filter(req.body));
    oteam.updatedBy = req.user; 
    var saveAddress = function () {
      if (!req.body.address)
        return Promise.resolve();

      return new Promise(function (resolve, reject) {
        var loc = req.body.address;
        var query = {_id: loc._id};

        //remove _id from location to update
        loc = _.omit(loc, '_id');
        loc = _.omit(loc, '__v');
        Location.findOneAndUpdate(query, loc, {new : true}, function (err, loc) {
          if (err)
          return reject();

          oteam.address = loc;
          resolve();
        });
      });
    };
 
    saveAddress()
      .then(function () {
        return oteam.save();
      }).then(function () {
      res.status(200).send(oteam);
      ProfileEvents.actionPerformed('oteam', 'updated', oteam, req.user);
    }).catch(next);
  }
];

var _search = function (req, res, next) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
    req.query.page ? req.query.page : 1,
    req.query.limit ? req.query.limit : 10
  );

  var createQuery = function () {
    var query = Oteam.find(), q = {}, queryObject = {query: query}; 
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

    if (req.query.signupType) {
      query.where({signupType: req.query.signupType});
    }

    if (req.query.club) { 
      query.where({club: req.query.club});
    }
    
    if (req.query.tournament) { 
      query.where({tournament: req.query.tournament});
    }
    if (req.query.players) { 
      query.where({players: req.query.players});
    }
    if (req.query.managers) { 
      query.where({managers: req.query.managers});
    }
    if (req.query.createdBy) { 
      query.where({createdBy: req.query.createdBy});
    }
    if (req.query.coaches) {
      query.where({coaches: req.query.coaches});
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
      var loc = {};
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

        query.in('address', locations.map(function (location) {
          return location._id;
        }));
        return queryObject;
      });
    }

    return Promise.resolve(queryObject);
  };

  createQuery().then(function (query) {
    query = query.query;
    paginator.createPaginationQuery(query)
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec(function (err, teams) {
        if (err)
        return next(err);

        createQuery().then(function (countQuery) {
          paginator.renderResponse(countQuery.query, teams, res);
        });
      });
  });

};

/**
 * Delete a oteam
 */
exports.remove = [
  function(req, res, next) {
    dependentsFinder.hasDependents([
      Ogame.find({$or: [{homeTeam: req.oteam._id}, {guestTeam: req.oteam._id}]}).count(),
      Otmember.find({team: req.oteam._id}).count(),
      OtournamentTeam.find({team: req.oteam._id}).count()
    ]).then(function(result) {
      if (result.hasDependents) {
        return result.renderErrorResponse(res);
      }

      next();
    }).catch(next);
  },
  function(req, res, next) {
    return req.oteam.remove()
      .then(function() {
        res.status(204).send();
      }).catch(next);
  }
];


/**
 * search teams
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

/**
 * 
 * @param {type} user: not null
 * @returns {exports@call;find@call;where@call;in@call;then}
 */
exports.teamsByCoach = function (req, res, next) {
  
  req.query.coaches = req.params.userId; 
  return _search(req, res, next); 
};
exports.teamsByCreator = function (req, res, next) {
  
  req.query.createdBy = req.params.userId; 
  return _search(req, res, next); 
};

exports.teamsByManager = function (req, res, next) {
  
  req.query.managers = req.params.userId; 
  return _search(req, res, next); 
};

  
exports.teamsByPlayer = function (req, res, next) {
  
  req.query.players = req.params.userId; 
  return _search(req, res, next); 
};
  
/**
 * 
 * @param {type} req
 * @param {type} res
 * @param {type} next
 * @returns {undefined}
 */
exports.teamsByClub = function (req, res, next) {
  req.query.club = req.params.clubId;
  return _search(req, res, next);
  
};
exports.teamsByTournament = function (req, res, next) {
  req.query.tournament = req.params.tournamentId;
  return _search(req, res, next);
  
}; 
