'use strict';

/**
 * Module dependencies.
 */
var oplayers = require('../controllers/oplayers.server.controller'),
  policy = require('../policies/oplayers.server.policy');

module.exports = function(app) {
  app.route('/api/oplayers')
    .get(oplayers.search);

  app.use('/api/oplayers/me', oplayers.findPlayerbyUser);
  app.use('/api/users/:userId/oplayer', oplayers.findPlayerbyUserId);

  app.route('/api/oplayers/me')
    .get(oplayers.read)
    .put(policy.isAllowed, oplayers.update);

  app.route('/api/oplayers/:playerId')
    .get(oplayers.read)
    .put(policy.isAllowed, oplayers.update);

  oplayers.findById.forEach(function(middleware) {
    app.param('playerId', middleware);
  });

};
