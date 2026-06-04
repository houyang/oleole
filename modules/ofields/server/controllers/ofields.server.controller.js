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
  Ofield = mongoose.model('Ofield'),
  Promise = require('promise'),
  inputfilter = require('../inputfilter/ofield.inputfilter'),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  populateOpts = {
    paths: 'createdBy address owner'
  };

exports.findOne = function(id, notFoundStatus) {
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {
    Ofield.findOne({_id: id})
        .populate(populateOpts.paths)
        .exec()
            .then(function (ofield) {
              if (!ofield) {
                return res.status(notFoundStatus).sendMessage('ofield_not_found');
              }
              req.ofield = ofield;
              next();
            }, next);
  };
};

exports.ofieldByID = function(req, res, next, id) {
  exports.findOne(id)(req, res, next);
};

exports.read = function (req, res) {
  return res.status(200).send(req.ofield);
};

var create = function(req, res, next) {
  req.ofield.createdBy = req.user;
  req.ofield.owner = req.user;

  var saveAddress = function () {
    if (!req.body.address)
        return Promise.resolve();

    req.ofield.address = new Location(req.body.address);
    req.ofield.address.owner = 'ofield';

    return Promise.resolve(req.ofield.address.save());
  };

  saveAddress()
        .then(function () {
          return req.ofield.save();
        }).then(function() {
          res.status(201).send(req.ofield);
          ProfileEvents.actionPerformed('ofield', 'created', req.ofield, req.user);
        }).catch(next);
};

exports.create = [
    middlewares.authentication,
    middlewares.allowedRoles([userCons.ROLE_MANAGER, userCons.ROLE_DIRECTOR]),
    function(req, res, next) {
      req.ofield = new Ofield(inputfilter.filter(req.body));
      next();
    },
    create
];

var update = function(req, res, next) {
  req.ofield.updatedBy = req.user;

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

        req.ofield.address = loc;
        resolve();
      });
    });
  };
  saveAddress().then(function() {
    return req.ofield.save();
  }).then(function() {
    res.status(200).send(req.ofield);
    ProfileEvents.actionPerformed('ofield', 'updated', req.ofield, req.user);
  }).catch(next);
};

exports.update = [
    middlewares.authentication,
    function (req, res, next) {
      _.extend(req.ofield, inputfilter.filter(req.body));
      next();
    },
    update
];

/**
 * Delete a field
 */
exports.delete = function(req, res, next) {

  req.ofield.remove(function(err) {
    if (err) return next(err);
    res.status(204).send({});
    ProfileEvents.actionPerformed('ofield', 'deleted', req.ofield, req.user);
  });
};



exports.search = function(req, res, next) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Ofield.find().populate(populateOpts.paths);


    if(req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      query.or([
          {'name':{'$regex':keywords, '$options':'i'}},
          {'statement': {'$regex':keywords, '$options':'i'}},
          {'description': {'$regex':keywords, '$options':'i'}}
      ]);
    }

    return query;
  };


  paginator.createPaginationQuery(createQuery())
      .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
      .exec()
        .then(function(ofields) {
          paginator.renderResponse(createQuery(), ofields, res);
        }, next);
};