'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    Otournament = mongoose.model('Otournament'),
    Oteam = mongoose.model('Oteam'),
    Odivision = mongoose.model('Odivision'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    OtournamentPlayer = mongoose.model('OtournamentPlayer'),
    ogameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate')),
    gameJobs = require(path.resolve('./modules/ogames/server/jobs/ogames.server.jobs')),
    ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events'));
 

/**
 * Division Count Count Update`
 * Update divisionCount when a division is created
 */
ProfileEvents.on('oleole.odivision.created', function(odivision, user) {
  documentUpdate.updateStatistics(Otournament,{_id: odivision.tournament}, 'divisionCount', 1);
});


/**
 * Division Count Count Update`
 * Update divisionCount when a division is removed
 */
ProfileEvents.on('oleole.odivision.deleted', function(odivision, user) {
  documentUpdate.updateStatistics(Otournament, {_id: odivision.tournament}, 'divisionCount', -1);
});


/**
 * Team Count Count Update`
 * Update teamCount when a team is removed
 */
ProfileEvents.on('oleole.otournamentteam.created', function(otournamentTeam, user) {
  documentUpdate.updateStatistics(Otournament, {_id: otournamentTeam.tournament}, 'teamCount', 1);
  if(otournamentTeam.division) {
    documentUpdate.updateStatistics(Odivision, {_id: otournamentTeam.division}, 'teamCount', 1);
  }

});



/**
 * Team Count Count Update`
 * Update teamCount when a team is removed
 */
ProfileEvents.on('oleole.otournamentteam.removed', function(otournamentTeam, user) {
  documentUpdate.updateStatistics(Otournament, {_id: otournamentTeam.tournament}, 'teamCount', -1);
  if(otournamentTeam.division) {
    documentUpdate.updateStatistics(Odivision, {_id: otournamentTeam.division}, 'teamCount', -1);
  }

});


/**
 * Club Count Count Update`
 * Update clubCount when a team is removed
 */
ProfileEvents.on('oleole.otournamentteam.clubJoined', function(otournamentTeam, user) {
  documentUpdate.updateStatistics(Otournament, {_id: otournamentTeam.tournament}, 'clubCount', 1);
});


/**
 * Players Count Count Update`
 * Update playerCount when a team is removed
 */
ProfileEvents.on('oleole.otournamentteam.playersAdded', function(otournamentTeam, count) {
  if(typeof count !== 'number') {
    return;
  }
  documentUpdate.updateStatistics(Otournament, {_id: otournamentTeam.tournament}, 'playerCount', count);
});

ProfileEvents.on('oleole.otournamentteam.playerAdded', function(otournamentTeam) {
  documentUpdate.updateStatistics(Otournament, {_id: otournamentTeam.tournament}, 'playerCount', 1);
});

ProfileEvents.on('oleole.otournamentteam.playerRemoved', function(otournamentTeam) {
  documentUpdate.updateStatistics(Otournament, {_id: otournamentTeam.tournament}, 'playerCount', -1);
});


/**
 * Count num of red/yellow cards for a team in a game
 * @param ogame
 * @param teamType
 * @param cardType
 * @returns {*}
 */
function cardRecordCount(ogame,teamType, cardType) {
  var recordCount = ogame[cardType].filter(function(cardRecord) {
    if(cardRecord.team === teamType) {
      return true;
    }
  });
  return recordCount.length;
}

/**
 * Update wins, loses and draws, redCount, yellowCount for tournament team and tournament is game is of tournament type
 */
ProfileEvents.on('oleole.ogame.completed', function(ogame) {
  gameJobs.gameCompleted(ogame);
});