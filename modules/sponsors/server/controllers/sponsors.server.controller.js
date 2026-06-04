'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
  path = require('path'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Location = mongoose.model('Location'),
  Sponsor = mongoose.model('Sponsor'),
  Oteam = mongoose.model('Oteam'),
  Otournament = mongoose.model('Otournament'),
  Ogame = mongoose.model('Ogame'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
  Promise = require('promise'),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  inputfilter = require('../inputfilter/sponsor.inputfilter'),
  dependentsFinder = require(path.resolve('./modules/core/server/services/dependents-finder.service')),
  populateOpts = {
    paths: 'owners createdBy updatedBy address',
    options: {
      populate: {
        'address': {select: 'country state city district streetAddress zipcode' },
        'owners': {select: userCons.USER_SELECT_FIELDS},
        'createdBy': {select: userCons.USER_SELECT_FIELDS},
        'updatedBy': {select: userCons.USER_SELECT_FIELDS}}
    }
    
  };

exports.findOne = function(id, notFoundStatus) {
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {
    if (!utils.validateObjectId(id)) {
      return res.status(notFoundStatus).sendMessage('sponsor_not_found');
    }
    Sponsor.findOne({_id: id})
      .deepPopulate(populateOpts.paths, populateOpts.options)
      .exec()
      .then(function (sponsor) {
        if (!sponsor) {
          return res.status(notFoundStatus).sendMessage('sponsor_not_found');
        }

        req.sponsor = sponsor;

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
  return res.status(200).send(req.sponsor);
};

exports.create = [
  middlewares.authentication,
  function (req, res, next) {
    
    var sponsor = new Sponsor(inputfilter.filter(req.body));
                   
    sponsor.createdBy = req.user._id;
    sponsor.owners = [req.user._id];

    var saveAddress = function () { 
      if (!req.body.address)
        return Promise.resolve();

      sponsor.address = new Location(req.body.address);
      sponsor.address.owner = 'sponsor'; 
      return Promise.resolve(sponsor.address.save());
    };

    saveAddress()
      .then(function () { 
        return sponsor.save();
      }).then(function () {
      res.status(201).send(sponsor);
    }).catch(next);
  }
];

exports.update = [
  middlewares.authentication,
  function (req, res, next) {
    var sponsor = _.extend(req.sponsor, inputfilter.filter(req.body));
    sponsor.updatedBy = req.user._id; 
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

          sponsor.address = loc;
          resolve();
        });
      });
    };

    saveAddress()
      .then(function () { 
        return sponsor.save();
      }).then(function () {
      res.status(200).send(sponsor);
    }).catch(next);
  }
];
  

var _search = function(req, res, next) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Sponsor.find();

    if(req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      query.or([
        {'name':{'$regex':keywords, '$options':'i'}},
        {'contactName': {'$regex':keywords, '$options':'i'}},
        {'email': {'$regex':keywords, '$options':'i'}},
        {'statement': {'$regex':keywords, '$options':'i'}},
        {'description': {'$regex':keywords, '$options':'i'}}
      ]);
    }
    if (req.query.owner) { 
      query.where({owners: req.query.owner});
    }   
    else {
      //normal query limited to active ones
      query.where({status: sponsorCons.STATUS_ACTIVE});
    }
    return query;
  };


  paginator.createPaginationQuery(createQuery())
    .deepPopulate(populateOpts.paths, populateOpts.options) 
    .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
    .exec()
    .then(function(sponsors) { 
      paginator.renderResponse(createQuery(), sponsors, res);
    }, next);
};

exports.search = function(req, res, next) {
  return _search(req, res, next);
};

exports.sponsorsByOwner = function (req, res, next) {
  
  req.query.owners = req.params.userId;
  
  console.log(req.query);
  return _search(req, res, next); 
};

exports.delete = [
  function(req, res, next) {
    dependentsFinder.hasDependents([
      Oteam.find({sponsors: req.sponsor._id}).count(),
      Otournament.find({sponsors: req.sponsor._id}).count(),
      Ogame.find({sponsors: req.sponsor._id}).count()
    ]).then(function(result) {
      if (result.hasDependents) {
        return result.renderErrorResponse(res);
      }

      next();
    }).catch(next);
  },
  function(req, res, next) {
    return req.sponsor.remove()
      .then(function() {
        res.status(204).send();
      }).catch(next);
  }
];
