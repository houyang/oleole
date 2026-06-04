'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    Oplayer = mongoose.model('Oplayer'),
    Otmember = mongoose.model('Otmember'),
    OtournamentPlayer = mongoose.model('OtournamentPlayer'),
    logger = require(path.resolve('./config/lib/bunyan-logger')),
    otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
    tournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
    tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate')),
    ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events'));

/**
 * team, game and tournament count update
 */


/**
 * Increase gameCount when the game status is completed
 */
ProfileEvents.on('oleole.ogame.completed', function(ogame) {

  Otmember.find({status: otmemberCons.STATUS_ACTIVE}).or([ {team: ogame.homeTeam}, {team: ogame.guestTeam} ]).then(function(otmembers) {
    var userIds = otmembers.map(function(otmember) {
      return otmember._id;
    });

    documentUpdate.updateStatistics(Oplayer, {user: {$in: userIds}}, 'gameCount', 1);

  }).catch(function(err) {
    logger.warn(err);
  });
});

/**
 * Tournament count update
 */
ProfileEvents.on('oleole.otournament.updated', function(otournament) {

  if(otournament.status === tournamentCons.STATUS_COMPLETED) {
    OtournamentPlayer.find({tournament: otournament._id, status: tournamentTeamCons.PLAYER_STATUS_ACTIVE})
        .then(function(tournamentTeams) {
          var teamIds = tournamentTeams.map(function(tournamentTeam) {
            return tournamentTeam.team;
          });
          documentUpdate.updateStatistics(Oplayer, {_id: {$in: teamIds}}, 'tournamentCount', 1);
        });
  }
});




