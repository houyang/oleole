'use strict';

/**
 * Module dependencies.
 */
var passport = require('passport'),
	LocalStrategy = require('passport-local').Strategy,
	User = require('mongoose').model('User'),
	path = require('path'),
    userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
	populateOpts = userCons.USER_POPULATE_OPTION_DEFAULT;

module.exports = function() {
  // Use local strategy
  passport.use(new LocalStrategy({
    passReqToCallback: true,
    usernameField: 'username',
    passwordField: 'password'
  },
		function(req, username, password, done) {
  User.findOne({
    username: username
  }).populate(populateOpts).exec(function(err, user) {
    if (err) {
      return done(err);
    }
    if (!user) {
      return done(null, false, {
        message: req.translate('authentication.unknown_account')
      });
    }
    if (!user.authenticate(password)) {
      return done(null, false, {
        message: req.translate('authentication.invalid_password')
      });
    }

    return done(null, user);
  });
		}
	));
};
