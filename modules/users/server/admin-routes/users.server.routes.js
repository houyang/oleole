'use strict';

/**
 * Module dependencies.
 */
var passport = require('passport');

module.exports = function(app) {
  // User Routes
  var users = require('../controllers/users.server.controller'),
      policy = require('../policies/users.server.policy');

  app.route('/api/users/:userId/deactivate').post(policy.isAllowed, users.deactivate);
  app.route('/api/users/:userId/activate').post(policy.isAllowed, users.activate);

  app.route('/api/users/:userId').delete(policy.isAllowed, users.remove);
};
