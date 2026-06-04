'use strict';

/**
 * Module dependencies.
 */
var ocmembers = require('../controllers/ocmembers.server.controller'),
  path = require('path'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  //policy = require('../policies/ocmembers.server.policy'),
  oplayers = require(path.resolve('./modules/oplayers/server/controllers/oplayers.server.controller')),
  memberPolicy = require(path.resolve('./modules/ocmembers/server/policies/ocmembers.server.policy')),
  clubPolicy = require(path.resolve('./modules/oclubs/server/policies/oclubs.server.policy')),
  playerPolicy = require(path.resolve('./modules/oplayers/server/policies/oplayers.server.policy'));

module.exports = function(app) {
  app.route('/api/oclubs/:clubId/invite-user')
    .post(clubPolicy.isAllowed, ocmembers.inviteUser);

  app.route('/api/oclubs/:clubId/invite-email')
    .post(clubPolicy.isAllowed, ocmembers.inviteEmail);

  app.route('/api/oclubs/:clubId/oplayers')
    .get(ocmembers.searchClubPlayers);

  app.route('/api/oclubs/:clubId/oplayers/me')
    .get(ocmembers.findPlayerinClub);

  app.route('/api/oplayers/me/oclubs')
    .get(ocmembers.searchAffiliatedClubs);

  app.route('/api/oplayers/:playerId/oclubs')
    .get(playerPolicy.isAllowed, ocmembers.searchClubsByPlayerId);
  
  app.route('/api/users/me/oclubs')
    .get(oplayers.findPlayerbyUser, playerPolicy.isAllowed, ocmembers.searchClubsByUserId);

  app.route('/api/oclubs/:clubId/oplayers/apply')
    .post(ocmembers.apply);

  app.use('/api/ocmembers', middlewares.authentication);
  

  app.route('/api/ocmembers/:ocmemberId')
    .get(ocmembers.read)
    .put(memberPolicy.isAllowed, ocmembers.update)
    .delete(ocmembers.remove);

  app.route('/api/ocmembers/:ocmemberId/accept-application')
    .post(ocmembers.acceptApplication);

  app.route('/api/ocmembers/:ocmemberId/deactivate')
    .post(ocmembers.deactivate);

  app.route('/api/ocmembers/:ocmemberId/reject-application')
    .post(ocmembers.rejectApplication);

  ocmembers.findById.forEach(function(middleware) {
    app.param('ocmemberId', middleware);
  });
};
