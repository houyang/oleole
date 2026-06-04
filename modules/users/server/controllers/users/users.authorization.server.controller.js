'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
	mongoose = require('mongoose'),
	path = require('path'),
	User = mongoose.model('User'),
	middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
    userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
	populateOpts = userCons.USER_POPULATE_OPTION_DEFAULT;

/**
 * User middleware
 */
exports.userByID = [
    middlewares.validateObjectId(),
    function(req, res, next, id) {
      User.findOne({
        _id: id
      }).populate(populateOpts).exec(function(err, user) {
        if (err) return next(err);
        if (!user) return res.status(404).sendMessage('not_found');
        req.profile = user;
        next();
      });
    }
];

/**
 * Require login routing middleware
 */
exports.requiresLogin = function(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).sendMessage('not_authenticated');
  }

  next();
};

/**
 * User authorizations routing middleware
 */
exports.hasAuthorization = function(roles) {

  var _this = this;

  return function(req, res, next) {

    _this.requiresLogin(req, res, function() {
      if (!req.user) {
        return res.status(403).sendMessage('forbidden');
      }
      if (_.intersection(req.user.roles, roles).length) {
        return next();
      } else {
        return res.status(403).sendMessage('forbidden');
      }
    });
  };
};
