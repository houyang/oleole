'use strict';

/**
 * Module dependencies.
 */
var sponsors = require('../controllers/sponsors.server.controller'),
policy = require('../policies/sponsors.server.policy');

module.exports = function(app) {
  app.route('/api/sponsors') 
    .post(policy.isCreateAllowed, sponsors.create)
    .get(policy.isSearchAllowed, sponsors.search);

  app.route('/api/users/:userId/sponsors')
   .get(policy.isSearchAllowed, sponsors.sponsorsByOwner); 
  
  app.route('/api/sponsors/:sponsorId')
    .get(sponsors.read)
    .put(policy.isUpdateAllowed, sponsors.update)
    .delete(policy.isDeleteAllowed, sponsors.delete);

  sponsors.findById.forEach(function(middleware) {
    app.param('sponsorId', middleware);
  });
};
  