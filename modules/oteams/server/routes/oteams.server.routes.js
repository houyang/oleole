'use strict';

/**
 * Module dependencies.
 */
var oteams = require('../controllers/oteams.server.controller'),
  policy = require('../policies/oteams.server.policy');

module.exports = function(app) {
  app.route('/api/oteams')
    .post(oteams.create)
    .get(oteams.search);

  app.route('/api/users/:userId/playedTeams')
    .get(oteams.teamsByPlayer);
 
  app.route('/api/users/:userId/coachedTeams')
    .get(oteams.teamsByCoach);
  
  app.route('/api/users/:userId/managedTeams')
    .get(oteams.teamsByManager); 
  app.route('/api/users/:userId/createdTeams')
    .get(oteams.teamsByCreator); 

  app.route('/api/oteams/:teamId')
    .get(oteams.read)
    .put(policy.isAllowed, oteams.update)
    .delete(policy.isAllowed, oteams.remove);

  app.route('/api/oclubs/:clubId/oteams')
    .get(oteams.teamsByClub);

  oteams.findById.forEach(function(middleware) {
    app.param('teamId', middleware);
  });
 
};
