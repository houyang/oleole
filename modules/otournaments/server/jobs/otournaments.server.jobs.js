'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    async = require('async'),
    Otournament = mongoose.model('Otournament'),
    Ogame = mongoose.model('Ogame'),
    Oteam = mongoose.model('Oteam'),
    Oplayer = mongoose.model('Oplayer'),
    Odivision = mongoose.model('Odivision'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    OtournamentPlayer = mongoose.model('OtournamentPlayer'),
    tournamentTeamConstatns = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate'));

/**
 * Update statistics tournament/division
 * @param otournament/odivision
 */
exports.updateTeamCount = function(document) {
  documentUpdate.updateStatistics(Otournament, {_id: document.tournament}, {teamCount:1});
  documentUpdate.updateStatistics(Odivision, {_id: document.division}, {teamCount:1});
};

exports.updatePlayerCount = function(document) {
  documentUpdate.updateStatistics(Otournament, {_id: document.tournament}, {playerCount:1});
  documentUpdate.updateStatistics(Odivision, {_id: document.division}, {playerCount:1});
};

exports.updateDivisionCount = function(document) {
  documentUpdate.updateStatistics(Otournament, {_id: document.tournament}, {divisionCount:1});
};

/**
 * Batch job name. Execute only this job with command: node batch-job -j recommendations
 * @type {string}
 */
exports.name = 'otournaments';

/**
 * Executes the recommendations sub jobs
 * @param callback
 */
exports.execute = function(callback) {
  if(!callback || typeof callback !== 'function') {
    callback = function(err) {
      console.log(err);
    };
  }

  var update = { $set:{
    teamCount: 0,
    playerCount: 0,
    divisionCount: 0
  }};


  var updateOptions = {new: true, multi: true};
    
  var cbFunction = function(cb) {
      return function(err, document) {
        if(err) console.log(err);
        cb(); 
      };  
    };
    
  async.parallel([
        function(cb) {
          Odivision.update({}, update, updateOptions, cbFunction(cb));
        },
        function(cb) {
          Otournament.update({}, update, updateOptions, cbFunction(cb));
        }
    ], function(err, results) {

      OtournamentTeam.find()
          .where('status')
          .equals(tournamentTeamConstatns.TEAM_STATUS_ACTIVE)
            .populate('tournament division').then(function(otournamentTeams) {
              otournamentTeams.forEach(function(otournamentTeam) {
                  exports.updateTeamCount(otournamentTeam);
                });
            });
      OtournamentPlayer.find()
          .where('status')
          .equals(tournamentTeamConstatns.PLAYER_STATUS_ACTIVE)
              .populate('tournament division').then(function(otournamentPlayers) {
                otournamentPlayers.forEach(function(otournamentPlayer) {
                  exports.updatePlayerCount(otournamentPlayer);
                });
              });

      Odivision.find().then(function(divisions) {
        divisions.forEach(function(division) {
          exports.updateDivisionCount(division);
        });

      });
    });

};

/**
 * Time Interval in milliseconds
 * @type {number}
 */
exports.interval = 84600000;


