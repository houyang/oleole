'use strict';

/**
 * Module dependencies.
 */
var tournamentTeam = require('../controllers/otournamentteam.server.controller'),
  path = require('path'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  tournamentPolicy = require('../policies/otournaments.server.policy'),
  teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy'));
 
module.exports = function(app) {
  app.route('/api/odivisions/:divisionId/oteams')
    .post(tournamentTeam.applyToDivision)
    .get(tournamentTeam.searchDivisionParticipants);

  app.route('/api/odivisions/:divisionId/invite')
    .post(tournamentTeam.inviteTeam);

  app.route('/api/odivisions/:divisionId/oteams/:teamId/accept-invitation')
    .post(tournamentTeam.acceptInvitation);

  app.route('/api/odivisions/:divisionId/oteams/:teamId')
    .get(tournamentTeam.findTeamInDivision);

  app.route('/api/otournaments/:tournamentId/oteams/:teamId')
    .get(tournamentTeam.findOneTeamInTournament);

  app.route('/api/otournaments/:tournamentId/oteams/:teamId/players')
    .get(tournamentPolicy.isAllowed, tournamentTeam.findPlayersByOtournamentTeam);
  app.route('/api/oteams/:teamId/otournaments/:tournamentId/players')
     .get(teamPolicy.isAllowed, tournamentTeam.findPlayersByOtournamentTeam);

  app.route('/api/otournaments/:tournamentId/oteams/:teamId/players/:playerUserId')
    .get(tournamentTeam.findPlayerInOtournamentTeam);

  app.route('/api/otournaments/:tournamentId/search-players')
    .get(tournamentTeam.searchSignedPlayersByTournament);
  app.route('/api/otournaments/:tournamentId/oteams/:teamId/search-players')
    .get(tournamentTeam.searchSignedPlayersByTournament);
  app.route('/api/odivisions/:divisionId/search-players')
    .get(tournamentTeam.searchSignedPlayersByTournament);
  app.route('/api/odivisions/:divisionId/oteams/:teamId/search-players')
    .get(tournamentTeam.searchSignedPlayersByTournament);

  app.route('/api/odivisions/:divisionId/oteams')
    .get(tournamentTeam.teamsOfDivision);
  app.route('/api/odivisions/:divisionId/oteam-standings')
      .get(tournamentTeam.teamStandingsOfDivision);

  app.route('/api/otournaments/:tournamentId/oteams')
    .get(tournamentTeam.teamsOfTournament);

  app.route('/api/oteams/:teamId/otournaments')
    .get(tournamentTeam.searchParticipatingTournaments);

  app.use('/api/otournament-participations', middlewares.authentication);

  app.route('/api/otournament-participations/:tournamentParticipationId')
    .get(tournamentTeam.read)
    .put(tournamentTeam.update)
    .delete(tournamentTeam.remove);

  app.route('/api/otournament-participations/:tournamentParticipationId/accept-application')
    .post(tournamentTeam.acceptApplication);

  app.route('/api/otournament-participations/:tournamentParticipationId/oplayers')
    .post(tournamentTeam.addPlayer)
    .get(tournamentTeam.findParticipatingPlayers);
  app.route('/api/otournament-participations/:tournamentParticipationId/otmembers')
      .post(tournamentTeam.addOtmemberToTournamentPlayers);

  app.route('/api/otournament-participations/:tournamentParticipationId/add-all-players')
    .post(tournamentTeam.addAllPlayers);

  app.route('/api/otournament-participations/:tournamentParticipationId/oplayers/:playerId')
    .delete(tournamentTeam.removePlayer);

  app.route('/api/otournament-player-participations/:playerParticipationId')
    .get(tournamentTeam.readPlayerParticipation)
    .post(tournamentTeam.selfUpdateTournamentPlayer)
    .delete(tournamentTeam.removePlayerParticipation);

  app.route('/api/otournament-participations/:tournamentParticipationId/approve-players')
    .post(tournamentTeam.approvePlayers);

  app.route('/api/otournament-participations/:tournamentParticipationId/captains')
    .post(tournamentTeam.addCaptain)
    .get(tournamentTeam.findCaptains);

  app.route('/api/otournament-participations/:tournamentParticipationId/captains/:playerId')
    .delete(tournamentTeam.removeCaptain);

  app.route('/api/users/:userId/otournaments')
    .get(tournamentTeam.getPlayedTournaments);
  app.route('/api/users/:userId/otournaments/:tournamentId/oteams')
    .get(tournamentTeam.getPlayedTournaments);  
  app.route('/api/users/:userId/otournaments/:tournamentId/oteams/:teamId')
    .get(tournamentTeam.getPlayedTournaments);

  app.route('/api/otournament-player-participations/:playerParticipationId/accept-liability')
    .post(tournamentTeam.acceptPlayerLiability);

  app.route('/api/otournament-participations/:tournamentParticipationId/accept-insurance')
    .post(tournamentTeam.acceptTeamInsurance);

  app.route('/api/otournament-player-participations/:playerParticipationId/accept-insurance')
    .post(tournamentTeam.acceptPlayerInsurance);

  app.route('/api/odivisions/:divisionId/groups')
   .get(tournamentTeam.readGroups);

  app.route('/api/odivisions/:divisionId/groups/:group/teams')
  .get(tournamentTeam.readGroupTeams);
 
  tournamentTeam.findById.forEach(function(middleware) {
    app.param('tournamentParticipationId', middleware);
  });

  tournamentTeam.findPlayerParticipationById.forEach(function(middleware) {
    app.param('playerParticipationId', middleware);
  });
};
