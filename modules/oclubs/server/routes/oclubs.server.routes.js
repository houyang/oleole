'use strict';

/**
 * Module dependencies.
 */
var oclubs = require('../controllers/oclubs.server.controller'),
  clubsPolicy = require('../policies/oclubs.server.policy');

module.exports = function(app) {
  app.route('/api/oclubs')
    .get(oclubs.search)
    .post(oclubs.create);

  app.route('/api/oclubs/:clubId')
    .get(oclubs.read)
    .put(clubsPolicy.isAllowed, oclubs.update)
    .delete(clubsPolicy.isAllowed, oclubs.delete);

  app.route('/api/users/:userId/managed-clubs')
    .get(oclubs.managedClubs);
  app.route('/api/users/:userId/coached-clubs')
    .get(oclubs.coachedClubs);
  app.route('/api/users/:userId/played-clubs')
    .get(oclubs.playedClubs);

  app.route('/api/oclubs/:clubId/oteams')
      .post(clubsPolicy.isAllowed, oclubs.addTeamsToClub)
      .put(clubsPolicy.isAllowed, oclubs.removeTeamFromClub);


  oclubs.findById.forEach(function(middleware) {
    app.param('clubId', middleware);
  });
};
 
