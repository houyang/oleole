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
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  otournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  inputfilter = require(path.resolve('./modules/otournaments/server/inputfilter/odivision.inputfilter')),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  dependentsFinder = require(path.resolve('./modules/core/server/services/dependents-finder.service')),
  populateOpts = {
    paths: 'tournament tournament.sponsors tournament.location',
    options: {
      populate: {
        'tournament': {select: otournamentCons.TOURNAMENT_SELECT_FIELDS},
        'tournament.location': {select: 'country state city district streetAddress zipcode' },
        'tournament.sponsors': {select: sponsorCons.SPONSOR_SELECT_FIELDS}
      }
    }
  },
  Promise = require('promise');

exports.findOne = function(id, notFoundStatus) {
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {
    Odivision.findOne({_id: id})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function (odivision) {
        if (!odivision) {
          return res.status(404).sendMessage('not_found');
        }

        req.odivision = odivision;

        next();
      }, next);
  };
};

exports.findById = [
  function (req, res, next, id) {
    exports.findOne(id)(req, res, next);
  }
];

exports.read = function (req, res) {
  return res.status(200).send(req.odivision);
};

exports.create = [
  function (req, res, next) {
    var odivision = new Odivision(inputfilter.filter(req.body));
    odivision.tournament = req.otournament;

    Promise.resolve(odivision.save())
      .then(function () {
        res.status(201).send(odivision);
        ProfileEvents.actionPerformed('odivision', 'created', odivision, req.user);
      }).catch(next);
  }
];

exports.update = [
  function (req, res, next) {
    var odivision = _.extend(req.odivision, inputfilter.filter(req.body));
    Promise.resolve(odivision.save())
      .then(function () {
        res.status(200).send(odivision);
        ProfileEvents.actionPerformed('odivision', 'updated', odivision, req.user);
      }).catch(next);
  }
];

exports.searchByTournament = [
  function (req, res, next) {
    var pagination = req.query.pagination ? parseInt(req.query.pagination) : 1;

    var createQuery = function () {
      var query = Odivision.find({tournament: req.otournament._id});
      if (req.query.keywords) {
        var keywords = new RegExp(req.query.keywords);
        query.or([
            {'title': {'$regex': keywords, '$options': 'i'}},
            {'description': {'$regex': keywords, '$options': 'i'}}
        ]);
      }
      return query;
    };

    if (pagination === 0) {
      return createQuery().exec()
        .then(function(divisions) {
          return res.status(200).send(divisions);
        }, next);
    }

    var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
      req.query.page ? req.query.page : 1,
      req.query.limit ? req.query.limit : 10
    );

    Promise.resolve(paginator.createPaginationQuery(createQuery())
      .deepPopulate(populateOpts.paths, populateOpts.options).exec())
      .then(function(divisions) {
        paginator.renderResponse(createQuery(), divisions, res);
      }).catch(next);
  }
];

/**
 * Delete a division
 */
exports.delete = [
  function(req, res, next) {
    dependentsFinder.hasDependents([
      Ogame.find({division: req.odivision._id}).count(),
      OtournamentTeam.find({division: req.odivision._id}).count()
    ]).then(function(result) {
      if (result.hasDependents) {
        return result.renderErrorResponse(res);
      }

      next();
    }).catch(next);
  },
  function(req, res, next) {
    return req.odivision.remove()
      .then(function() {
        res.status(204).send({});
        ProfileEvents.actionPerformed('odivision', 'created', req.odivision, req.user);
      }).catch(next);
  }
];
