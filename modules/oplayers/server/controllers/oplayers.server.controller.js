'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Oplayer = mongoose.model('Oplayer'),
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  inputfilter = require('../inputfilter/oplayer.inputfilter'),
  UserController = require(path.resolve('./modules/users/server/controllers/users/users.profile.server.controller')),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  populateOpts = [{path:'user', select: userCons.USER_SELECT_FIELDS}],
  Promise = require('promise');

var findOne = function(q, notFoundStatus, popOpts) {
  notFoundStatus = notFoundStatus || 404;
  popOpts = popOpts || populateOpts;
  return function (req, res, next) {
    Oplayer.findOne(q)
      .populate(popOpts)
      .exec()
      .then(function (oplayer) {
        if (!oplayer) {
          return res.status(notFoundStatus).sendMessage('oplayer_not_found');
        }

        req.oplayer = oplayer;

        next();
      }, next);
  };
};

exports.findOne = function(id, notFoundStatus, populateOpts) {
  return findOne({_id: id}, notFoundStatus, populateOpts);
};

exports.findById = [
  middlewares.validateObjectId(),
  function(req, res, next, id) {
    findOne({_id: id})(req, res, next);
  }
];

exports.findPlayerbyUser = [
  middlewares.authentication,
  function(req, res, next) {
    findOne({user: req.user._id})(req, res, next);
  }
];

exports.findPlayerbyUserId = function(req, res, next) { 
  if (!req.params.userId){
    return res.status(404).sendMessage('oplayer_not_found');
  }
   
  Oplayer.findOne({user: req.params.userId})
    .populate(populateOpts)
    .exec()
      .then(function (oplayer) {
        if (!oplayer) {
          return res.status(404).sendMessage('oplayer_not_found');
        }

        req.oplayer = oplayer;
        return res.status(200).send(req.oplayer);
 
      }, next);
  
};

exports.read = function(req, res) {
  return res.status(200).send(req.oplayer);
};

exports.update = [
  middlewares.authentication,
  function(req, res, next) {
    var oplayer = _.extend(req.oplayer , inputfilter.filter(req.body));
    oplayer.save()
      .then(function() {
        res.status(200).send(oplayer);
        ProfileEvents.actionPerformed('oplayer', 'updated', req.oplayer, req.user);
      }, function(err) {
        next(err);
      });
  }
];

exports.search = function(req, res, next) {
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Oplayer.find();

    // can't resolve query from promise  because query itself is a promise
    // so we resolve queryObject instead
    var queryObject = {query: query};
    query.profileScope = oplayerCons.PROFILE_PUBLIC;

    if (req.query.id) {
      if (typeof req.query.id === 'string') {
        query.in('_id', req.query.id.split(','));
      } else {
        query.in('_id', req.query.id);
      }
    }

    if (req.query.user) {
      if (typeof req.query.id === 'string') {
        query.in('user', req.query.user.split(','));
      } else {
        query.in('user', req.query.user);
      }
    }

    if(req.query.keywords) {
      return UserController.getUsersIdByKeyword(req.query.keywords)
        .then(function(users) {
          query.in('user', users);
          return queryObject;
        });
    }

    return Promise.resolve(queryObject);
  };

  var countQuery;
  createQuery().then(function(queryObj){
    countQuery = Oplayer.find(queryObj.query.getQuery());
    var paginationQuery = paginator.createPaginationQuery(queryObj.query);
    return paginationQuery.sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
      .populate(populateOpts);
  }).then(function(oplayers){
    paginator.renderResponse(countQuery, oplayers, res);
  }).catch(next);
};
