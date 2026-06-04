'use strict';

/**
 * Module dependencies.
 */
var path = require('path'),
  ogames = require('../controllers/ogames.server.controller'),
  divisionPolicy = require(path.resolve('./modules/otournaments/server/policies/odivisions.server.policy')),
  policy = require('../policies/ogames.server.policy');

module.exports = function(app) {
  app.route('/api/ogames')
    .post(ogames.create)
    .get(ogames.search);

  app.route('/api/odivisions/:divisionId/ogames')
    .post(ogames.createTournamentGame)
    .get(ogames.gamesByTournameDivision);
  app.route('/api/odivisions/:divisionId/groupstandings') 
      .get(ogames.teamGroupStandingsByTournameDivision);
  app.route('/api/otournaments/:tournamentId/groupstandings') 
      .get(ogames.teamGroupStandingsByTournameDivision);
  app.route('/api/odivisions/:divisionId/calculated-oteam-standings') 
      .get(ogames.teamStandingsByTournameDivision);

  app.route('/api/otournaments/:tournamentId/ogames')
    .post(ogames.createTournamentGame)
    .get(ogames.gamesByTournament);
  app.route('/api/oteams/:teamId/ogames')
    .get(ogames.gamesByTeam);

  app.route('/api/oclubs/:clubId/ogames')
    .get(ogames.gamesByClub);
 

  app.route('/api/ogames/:gameId')
    .get(ogames.read)
    .delete(policy.isAllowed, ogames.remove)
    .put(policy.isAllowed, ogames.update);

  app.route('/api/ogames/:gameId/complete')
    .post(ogames.complete);

  app.route('/api/ogames/:gameId/cancel')
    .post(policy.isAllowed, ogames.cancel);

  app.route('/api/ogames/:gameId/signup')
    .post(ogames.signup);

  app.route('/api/ogames/:gameId/signout')
    .post(ogames.signout);

  app.route('/api/ogames/:gameId/check-in')
    .post(ogames.checkIn);

  app.route('/api/ogames/:gameId/check-out')
    .post(ogames.checkOut);

  app.route('/api/oplayers/:playerId/ogames')
    .get(ogames.gamesByPlayer);

  app.route('/api/oreferees/:refereeId/ogames')
    .get(ogames.gamesByReferee);

  app.route('/api/ocoaches/:coachId/ogames')
    .get(ogames.gamesByCoach);

  app.route('/api/users/:userId/playergames')
    .get(ogames.gamesByPlayerUser);

  app.route('/api/users/:userId/refereegames')
    .get(ogames.gamesByRefereeUser);

  app.route('/api/users/:userId/coachgames')
    .get(ogames.gamesByCoachUser);

  app.route('/api/users/:userId/ownergames')
    .get(ogames.gamesByOwner);

  app.route('/api/ogames/:gameId/oteams/:teamSymbol')
    .get(ogames.teamGameDetail)
    .put(ogames.updateTeamGameDetail);

  ogames.findById.forEach(function(middleware) {
    app.param('gameId', middleware);
  });
};
