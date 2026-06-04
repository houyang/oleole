'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Ocoach = mongoose.model('Ocoach'),
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  ocoachCons = require(path.resolve('./modules/ocoaches/server/models/ocoach.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  inputfilter = require('../inputfilter/ocoach.inputfilter'),
  UserController = require(path.resolve('./modules/users/server/controllers/users/users.profile.server.controller')),
  populateOpts = [{path:'user', select: userCons.USER_SELECT_FIELDS}],
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  Promise = require('promise');

var _findOne = function(q, notFoundStatus) {
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {
    Ocoach.findOne(q)
      .populate(populateOpts)
      .exec()
      .then(function (ocoach) {
        if (!ocoach) {
          return res.status(notFoundStatus).sendMessage('ocoach_not_found');
        }

        req.ocoach = ocoach;

        next();
      }, next);
  };
};

exports.findOne = function(id, notFoundStatus) {
  return _findOne({_id: id}, notFoundStatus);
};

exports.findById = [
  middlewares.validateObjectId(),
  function(req, res, next, id) {
    _findOne({_id: id})(req, res, next);
  }
];
exports.myCoach = [
  
  middlewares.authentication,
  function(req, res, next) {
    console.log('myCoach' + req.user._id); 
    _findOne({user: req.user._id})(req, res, next);
  }
];
exports.coachbyUserId = function(req, res, next, coachUserId) {
  console.log('coachUserId='+coachUserId);
  _findOne({user: coachUserId})(req, res, next);
};

exports.read = function(req, res) {
  return res.status(200).send(req.ocoach);
};

exports.update = [
  middlewares.authentication,
  function(req, res, next) {
    var ocoach = _.extend(req.ocoach , inputfilter.filter(req.body));
    ocoach.save()
      .then(function() { 
        res.status(200).send(ocoach);
        ProfileEvents.actionPerformed('ocoach', 'updated', req.ocoach, req.user);
      }, function(err) {
        next(err);
      });
  }
];

exports.search = function(req, res, next) { 
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Ocoach.find();

    // can't resolve query from promise  because query itself is a promise
    // so we resolve queryObject instead
    var queryObject = {query: query};
    query.profileScope = ocoachCons.PROFILE_PUBLIC;

    if (req.query.id) {
      if (typeof req.query.id === 'string') {
        query.in('_id', req.query.id.split(','));
      } else {
        query.in('_id', req.query.id);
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
    countQuery = Ocoach.find(queryObj.query.getQuery());
    var paginationQuery = paginator.createPaginationQuery(queryObj.query);
    return paginationQuery.sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
      .populate(populateOpts);
  }).then(function(ocoaches){
    paginator.renderResponse(countQuery, ocoaches, res);
  }).catch(next);
};
