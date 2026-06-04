'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    Oteam = mongoose.model('Oteam'),
    Oclub = mongoose.model('Oclub'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    gameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants')),
    tournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
    tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate')),
    ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events'));

/**
 * Member Count
 */

/**
 * Member Count Count Update
 * Update memberCount when a player joins the team i.e. when an otmember is accepted
 */
ProfileEvents.on('oleole.otmember.accepted', function(otmember) {
  console.log('otmember accepted');
  documentUpdate.updateStatistics(Oteam, {_id: otmember.team}, 'memberCount', 1);
});

/**
 * Member Count Update
 * Update memberCount when a member is deactivated.
 */
ProfileEvents.on('oleole.otmember.deactivated', function(otmember) {
  documentUpdate.updateStatistics(Oteam, {_id: otmember.team},'memberCount', -1);
});

/**
 * Member Count Update
 * Update memberCount when a member is removed.
 */
ProfileEvents.on('oleole.otmember.removed', function(otmember) {
  documentUpdate.updateStatistics(Oteam, {_id: otmember.team},'memberCount', -1);
});

/**
 * Tournament count update
 */
ProfileEvents.on('oleole.otournament.updated', function(otournament) {
  if(otournament.status === tournamentCons.STATUS_COMPLETED) {
    OtournamentTeam.find({tournament: otournament._id, status: tournamentTeamCons.TEAM_STATUS_ACTIVE})
        .then(function(tournamentTeams) {
          var teamIds = tournamentTeams.map(function(tournamentTeam) {
            return tournamentTeam.team;
          });
          documentUpdate.updateStatistics(Oteam, {_id: {$in: teamIds}}, 'tournamentCount', 1);
        });
  }
});











