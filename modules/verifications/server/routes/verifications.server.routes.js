'use strict';

module.exports = function(app) {
  var verifications = require('../controllers/verifications.server.controller'),
  policies = require('../policies/verifications.server.policy');

  // Verifications Routes
  app.route('/api/verifications').all(policies.isAllowed)
  .get(verifications.list)
  .post(verifications.create);

  app.route('/api/verifications/:verificationId').all(policies.isAllowed)
  .get(verifications.read)
  .put(verifications.update)
  .delete(verifications.delete);

  // Finish by binding the Sorg middleware
  app.param('verificationId', verifications.verificationById);
};
