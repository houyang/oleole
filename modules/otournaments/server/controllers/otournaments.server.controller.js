'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  Ogame = mongoose.model('Ogame'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  Location = mongoose.model('Location'),
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  otournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  inputfilter = require(path.resolve('./modules/otournaments/server/inputfilter/otournament.inputfilter')),
  odivisionInputfilter = require(path.resolve('./modules/otournaments/server/inputfilter/odivision.inputfilter')),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  dependentsFinder = require(path.resolve('./modules/core/server/services/dependents-finder.service')),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
  populateOpts = {
    paths: 'createdBy sponsors location directors referees',
    options: {
      populate: {
        'createdBy': {select: userCons.USER_SELECT_FIELDS},
        'directors': {select: userCons.USER_SELECT_FIELDS},
        'referees': {select: userCons.USER_SELECT_FIELDS},
        'sponsors': {select: sponsorCons.SPONSOR_SELECT_FIELDS},
        'location': {select: 'country state city district streetAddress zipcode'}
      }
    }
  },
  Promise = require('promise');

var find = function(q, req, res, next, cb) {
  Otournament.findOne(q)
    .deepPopulate(populateOpts.paths, populateOpts.options)
    .exec()
    .then(function (otournament) {
      if (!otournament) {
        res.status(404).sendMessage('not_found');
        if (cb) cb();
        return;
      }

      req.otournament = otournament;

      next();
    }, next);
};

exports.findById = [
  middlewares.validateObjectId(),
  function (req, res, next, id) {
    find({_id: id}, req, res, next);
  }
];

exports.tournamentByID = function(req, res, next, id) {  
  Otournament.findById(id).exec(function(err, otournament) {
    if (err) return next(err);
    if (!otournament) {    
      return res.status(404).sendMessage('not_found');
    }
    req.otournament = otournament ;
    next();
  });
};


exports.tournamentByCode = function(req, res, next, code) {
  Otournament.findOne({code: code})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec(function(err, otournament) {
    if (err) return next(err);
    if(!otournament) {
      res.render('modules/core/server/views/404', {
        url: req.url
      });
      return;
    }

    req.otournament = otournament ;
    next();
  });
};

// if tournament does not exist, remove odivision
exports.findByDivision = function(req, res, next) {
  if (!req.odivision.tournament) {
    res.status(404).sendMessage('not_found');
    return req.odivision.remove();
  }
  find({_id: req.odivision.tournament._id || req.odivision.tournament}, req, res, next, function() {
    req.odivision.remove();
  });
};

exports.read = function (req, res) {
  return res.status(200).send(req.otournament);
};

exports.create = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_DIRECTOR),
  function (req, res, next) {
    var otournament = new Otournament(inputfilter.filter(req.body));
    otournament.createdBy = req.user;
    if (!otournament.code) {
      console.log(req.body.title);
      otournament.code = otournament.title.trim().split(' ').join('_');
    }
    Otournament.findUniqueCode(otournament.code, null, function(availableCode){
      otournament.code = availableCode; 
      var saveLocation = function () {
        if (!req.body.location)
          return Promise.resolve();

        otournament.location = new Location(req.body.location);
        otournament.location.owner = 'otournament';

        return Promise.resolve(otournament.location.save());
      };

      otournament.directors.push(req.user._id);

      saveLocation()
        .then(function () {
          return otournament.save();
        }).then(function () {
          ProfileEvents.actionPerformed('otournament', 'created', otournament, req.user);
          var odivision = new Odivision(odivisionInputfilter.filter(req.body));
          odivision.tournament = otournament;
          odivision.scheduleType = otournament.scheduleType;
           
          return odivision.save();
        }).then(function() {
          res.status(201).send(otournament);
        }).catch(next);
    });
  }
];

exports.update = function (req, res, next) {
  var otournament = _.extend(req.otournament, inputfilter.filter(req.body));
  otournament.updatedBy = req.user; 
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

        otournament.location = loc;
        resolve();
      });
    });
  };

  saveLocation()
    .then(function () {
      return otournament.save();
    }).then(function () {
    res.status(200).send(otournament);
    ProfileEvents.actionPerformed('otournament', 'updated', otournament, req.user);
  }).catch(next);
};

exports.search = function(req, res, next) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
    req.query.page ? req.query.page : 1,
    req.query.limit ? req.query.limit : 10
  );

  var createQuery = function () {
    var query = Otournament.find(), q = {}, queryObject = {query: query};

    if (req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      query.or([
        {'email': {'$regex': keywords, '$options': 'i'}},
        {'title': {'$regex': keywords, '$options': 'i'}},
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
      var loc = {owner: 'otournament'};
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
    paginator.createPaginationQuery(query)
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate') 
      .exec(function (err, otournaments) {
        if (err)
          return next(err);

        createQuery().then(function (countQuery) {
          paginator.renderResponse(countQuery.query, otournaments, res);
        });
      });
  });
}; 
/**
 * Tournaments directed by the authenticated user
 */
exports.directedTournaments = [
  middlewares.authentication,
  function (req, res, next) {
    var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
      req.query.page ? req.query.page : 1,
      req.query.limit ? req.query.limit : 10
    );

    var createQuery = function () {
      return Otournament.find({directors: req.user._id});
    };

    Promise.resolve(paginator.createPaginationQuery(createQuery())
        .deepPopulate(populateOpts.paths, populateOpts.options)
        .exec())
      .then(function(tournaments) {
        paginator.renderResponse(createQuery(), tournaments, res);
      }).catch(next);
  }
];

/**
 * Delete a tournament
 */
exports.delete = [
  function(req, res, next) {
    dependentsFinder.hasDependents([
      Ogame.find({tournament: req.otournament._id}).count(),
      OtournamentTeam.find({tournament: req.otournament._id}).count()
    ]).then(function(result) {
      if (result.hasDependents) {
        return result.renderErrorResponse(res);
      }

      return Odivision.find({tournament: req.otournament._id})
        .count()
        .exec()
        .then(function(count) {
          // tournament can be deleted if 1 division exists
          // because 1 division is created by default
          if (count > 1) {
            return res.status(400).send({
              message: req.translate('dependents_exists'),
              errorCode: errorCodeManager.getCode('DEPENDENTS_EXIST'),
              errorMeta: {
                model: 'Odivision',
                count: count
              }
            });
          }

          next();
        });
    }).catch(next);
  },
  function(req, res, next) {
    return req.otournament.remove()
      .then(function() {
        res.status(204).send({});
      }).catch(next);
  }
];
