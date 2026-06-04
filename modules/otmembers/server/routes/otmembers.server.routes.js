'use strict';

/**
 * Module dependencies.
 */
var otmembers = require('../controllers/otmembers.server.controller'),
  path = require('path'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  //policy = require('../policies/otmembers.server.policy'),
  oplayers = require(path.resolve('./modules/oplayers/server/controllers/oplayers.server.controller')),
  memberPolicy = require(path.resolve('./modules/otmembers/server/policies/otmembers.server.policy')),
  teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy')),
  playerPolicy = require(path.resolve('./modules/oplayers/server/policies/oplayers.server.policy'));

module.exports = function(app) {
  app.route('/api/oteams/:teamId/invite-user')
    .post(teamPolicy.isAllowed, otmembers.inviteUser);

  app.route('/api/oteams/:teamId/invite-email')
    .post(teamPolicy.isAllowed, otmembers.inviteEmail);

  app.route('/api/oteams/:teamId/oplayers')
    .get(otmembers.searchTeamPlayers);
  app.route('/api/oteams/:teamId/teammates')
    .get(otmembers.listTeamatePlayers);


  app.route('/api/oteams/:teamId/oplayers/me')
    .get(otmembers.findPlayerinTeam);

  app.route('/api/oplayers/me/oteams')
    .get(otmembers.searchAffiliatedTeams);

  app.route('/api/oplayers/:playerId/oteams')
    .get(playerPolicy.isAllowed, otmembers.searchTeamsByPlayerId);
  
  app.route('/api/users/me/oteams')
    .get(oplayers.findPlayerbyUser, playerPolicy.isAllowed, otmembers.searchTeamsByUserId);

  app.route('/api/oteams/:teamId/oplayers/apply')
    .post(otmembers.apply);

  app.use('/api/otmembers', middlewares.authentication);

  /*app.route('/api/otmembers')
    .post(otmembers.create);*/

  app.route('/api/otmembers/:otmemberId')
    .get(otmembers.read)
    .put(memberPolicy.isAllowed, otmembers.update)
    .delete(otmembers.remove);

  app.route('/api/otmembers/:otmemberId/accept-application')
    .post(otmembers.acceptApplication);

  app.route('/api/otmembers/:otmemberId/deactivate')
    .post(otmembers.deactivate); 

  app.route('/api/otmembers/:otmemberId/reject-application')
    .post(otmembers.rejectApplication);

  otmembers.findById.forEach(function(middleware) {
    app.param('otmemberId', middleware);
  });
};
