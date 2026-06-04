'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Oreferee = mongoose.model('Oreferee'),
  _ = require('lodash'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  orefereeCons = require(path.resolve('./modules/oreferees/server/models/oreferee.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  inputfilter = require('../inputfilter/oreferee.inputfilter'),
  UserController = require(path.resolve('./modules/users/server/controllers/users/users.profile.server.controller')),
  ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events')),
  populateOpts = [{path:'user', select: userCons.USER_SELECT_FIELDS}],
  Promise = require('promise');

var _findOne = function(q, notFoundStatus) {
  notFoundStatus = notFoundStatus || 404;
  return function (req, res, next) {
    Oreferee.findOne(q)
      .populate(populateOpts)
      .exec()
      .then(function (oreferee) {
        if (!oreferee) {
          return res.status(notFoundStatus).sendMessage('oreferee_not_found');
        }

        req.oreferee = oreferee;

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
exports.myReferee = [
  
  middlewares.authentication,
  function(req, res, next) { 
    _findOne({user: req.user._id})(req, res, next);
  }
];
exports.refereebyUserId = [function(req, res, next) {
  _findOne({user: req.params.userId})(req, res, next);
}, function( req, res) {
  exports.read(req, res);
}];

exports.read = function(req, res) {
  return res.status(200).send(req.oreferee);
};

exports.update = [
  middlewares.authentication,
  function(req, res, next) { 
    var oreferee = _.extend(req.oreferee , inputfilter.filter(req.body));
    oreferee.save()
      .then(function() {   
        res.status(200).send(oreferee);
        ProfileEvents.actionPerformed('orefrees', 'updated', req.oreferee, req.user);
      }, next);
  }
];

exports.search = function(req, res, next) { 
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page || 1, req.query.limit || 10);

  var createQuery = function() {
    var query = Oreferee.find();

    // can't resolve query from promise  because query itself is a promise
    // so we resolve queryObject instead
    var queryObject = {query: query};
    query.profileScope = orefereeCons.PROFILE_PUBLIC;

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
    countQuery = Oreferee.find(queryObj.query.getQuery());
    var paginationQuery = paginator.createPaginationQuery(queryObj.query);
    return paginationQuery.sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-createdDate')
      .populate(populateOpts);
  }).then(function(oreferees){
    paginator.renderResponse(countQuery, oreferees, res);
  }).catch(next);
};
