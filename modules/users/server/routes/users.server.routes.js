'use strict';

/**
 * Module dependencies.
 */
var passport = require('passport');

module.exports = function(app) {
  // User Routes
  var users = require('../controllers/users.server.controller'),
          userRoles = require('../controllers/users/user-roles.server.controller'),
          emailVerificationController = require('../controllers/users/users.email-verification.server.controller'),
          policy = require('../policies/users.server.policy');

  // Setting up the users profile api
  app.route('/api/users/me/account-status').get(policy.isAllowed, users.getAccountStatus);
  app.route('/api/users/me').get(policy.isAllowed, users.me);
  app.route('/api/users/:userId').put(policy.isAllowed, users.update);
  app.route('/api/users/me/wizard').put(policy.isAllowed, users.updateWizard);
  app.route('/api/users/:targetUserId').put(policy.isAllowed, users.update);
 
  app.route('/api/users')
      .get(policy.isAllowed, users.search)
      .post(policy.isAllowed, users.bulkAdd);
  app.route('/api/users/createByManager')
      .post(policy.isAllowed, users.createByManager);

  app.route('/api/users/me/cellphone').post(policy.isAllowed, users.updateCellphone);
  app.route('/api/users/me/email').post(policy.isAllowed, users.updateEmail);
  app.route('/api/users/me/verify-email').post(policy.isAllowed, users.verifyEmail);
  app.route('/api/users/me/request-email-verification-code').post(policy.isAllowed, users.requestEmailVerificationCode);

  app.route('/api/users/accounts').delete(policy.isAllowed, users.removeOAuthProvider);
  app.route('/api/users/password').post(policy.isAllowed, users.changePassword);
  app.route('/api/users/picture').post(policy.isAllowed, users.changeProfilePicture);

  app.route('/api/users/me/roles').post(policy.isAllowed, userRoles.create);
  app.route('/api/users/me/roles/:role').delete(policy.isAllowed, userRoles.remove);
  app.route('/api/users/me/wechat-verification').post(policy.isAllowed, users.validateWechatToken);

  app.route('/api/users/me/email-verification').post(policy.isAllowed, emailVerificationController.create);

  users.userByID.forEach(function(middleware) {
    app.param('userId', middleware);
  });
};
