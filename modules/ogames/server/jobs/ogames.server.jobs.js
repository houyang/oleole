'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    async = require('async'),
    Otournament = mongoose.model('Otournament'),
    Ogame = mongoose.model('Ogame'),
    Oteam = mongoose.model('Oteam'),
    Otmember = mongoose.model('Otmember'),
    Oplayer = mongoose.model('Oplayer'),
    Odivision = mongoose.model('Odivision'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    OtournamentPlayer = mongoose.model('OtournamentPlayer'),
    ogameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate')),
    ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events'));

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
 * Get players from a game
 * @param ogame
 * @param type
 */
function getPlayersForGame(ogame, recordType) {
  var recordPlayers = [];

  if(ogame[recordType]) {
    ogame[recordType].forEach(function(record) {
      if(record.player) {
        recordPlayers.push(record.player);
      } else {
        recordPlayers.push(record);
      }
    });
  }
  return recordPlayers;
}

function getStarters(ogame, team) {
  var starters = [];
  if(ogame.starters[team]) {
    ogame.starters[team].forEach(function(record) {
      starters.push(record.replaced);
    });
  }
  return starters;
}

/**
 * get substitution players
 * @param ogame
 * @param team
 * @returns {Array}
 */
function getSubstitutedPlayers(ogame, team) {
  var substitutions = [];
  if(ogame.substitutions[team]) {
    ogame.substitutions[team].forEach(function(record) {
      if(record.replaced) {
        substitutions.push(record.replaced);
      }

      if(record.replacedBy) {
        substitutions.push(record.replacedBy);
      }

    });
  }
  return substitutions;
}

/**
 * Update statistics for team, tournamentteam, players when game is completed
 * @param ogame
 */
exports.gameCompleted = function(ogame) {

  if (ogame.status !== ogameCons.GAME_COMPLETED)
    return;

  var homeTeamScore = ogame.homeTeamScore;
  var guestTeamScore = ogame.guestTeamScore;

  var homeTeamRedCount = cardRecordCount(ogame, ogameCons.TEAM_HOME, 'redRecords');
  var homeTeamYellowCount = cardRecordCount(ogame, ogameCons.TEAM_HOME, 'yellowRecords');

  var guestTeamRedCount = cardRecordCount(ogame, ogameCons.TEAM_GUEST, 'redRecords');
  var guestTeamYellowCount = cardRecordCount(ogame, ogameCons.TEAM_GUEST, 'yellowRecords');
  //update score
  documentUpdate.updateStatistics(Oteam, {_id: ogame.homeTeam}, {score:homeTeamScore});
  documentUpdate.updateStatistics(Oteam, {_id: ogame.guestTeam}, {score:guestTeamScore});

  if (ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
    if(ogame.tournament && !ogame.tournament.winPoints) {
      ogame.tournament.winPoints = 3;
    }
    if(ogame.tournament && !ogame.tournament.tiePoints) {
      ogame.tournament.tiePoints = 1;
    }
  }

  if(homeTeamScore > guestTeamScore) {
    if(ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
      documentUpdate.updateStatistics(OtournamentTeam, {team: ogame.homeTeam, tournament: ogame.tournament}, {winCount:1, score: ogame.tournament.winPoints});
      documentUpdate.updateStatistics(OtournamentTeam, {team: ogame.guestTeam, tournament: ogame.tournament}, {lossCount:1});
    }
    documentUpdate.updateStatistics(Oteam, {_id: ogame.homeTeam}, {winCount:1});
    documentUpdate.updateStatistics(Oteam, {_id: ogame.guestTeam}, {lossCount:1});


  } else if(homeTeamScore < guestTeamScore) {
    if(ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
      documentUpdate.updateStatistics(OtournamentTeam, {team: ogame.homeTeam, tournament: ogame.tournament}, {lossCount:1});
      documentUpdate.updateStatistics(OtournamentTeam, {team: ogame.guestTeam, tournament: ogame.tournament}, {winCount:1, score: ogame.tournament.winPoints});
    }

    documentUpdate.updateStatistics(Oteam, {_id: ogame.homeTeam}, {lossCount:1});
    documentUpdate.updateStatistics(Oteam, {_id: ogame.guestTeam}, {winCount:1});


  } else {
    //draw
    if(ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
      documentUpdate.updateStatistics(OtournamentTeam, {team: {$in: [ogame.guestTeam,ogame.homeTeam]}, tournament: ogame.tournament}, {tieCount: 1, score: ogame.tournament.tiePoints});
    }
    documentUpdate.updateStatistics(Oteam, {_id: {$in: [ogame.guestTeam,ogame.homeTeam]}}, {tieCount: 1});

  }

  documentUpdate.updateStatistics(OtournamentTeam, {team: ogame.guestTeam, tournament: ogame.tournament},
        {
          goalCount:guestTeamScore,
          lossGoalCount: homeTeamScore,
          gameCount: 1,
          redCount: guestTeamRedCount,
          yellowCount: guestTeamYellowCount
        }
    );

  documentUpdate.updateStatistics(OtournamentTeam, {team: ogame.homeTeam, tournament: ogame.tournament},
        {
          goalCount:homeTeamScore,
          lossGoalCount: guestTeamScore,
          gameCount:1,
          redCount: homeTeamRedCount,
          yellowCount: homeTeamYellowCount
        }
    );

  documentUpdate.updateStatistics(Oteam, {_id: ogame.homeTeam},
        {
          goalCount:homeTeamScore,
          gameCount:1,
          lossGoalCount: guestTeamScore,
          redCount: homeTeamRedCount,
          yellowCount: homeTeamYellowCount
        }
    );


  documentUpdate.updateStatistics(Oteam, {_id: ogame.guestTeam},
        {
          goalCount:guestTeamScore,
          lossGoalCount: homeTeamScore,
          gameCount: 1,
          redCount: guestTeamRedCount,
          yellowCount: guestTeamYellowCount
        }
    );

  if(ogame.gameType === ogameCons.TYPE_TOURNAMENT) {
    documentUpdate.updateStatistics(Otournament, {_id: ogame.tournament}, {
      gameCount: 1,
      redCount: (guestTeamRedCount + homeTeamRedCount),
      yellowCount: (guestTeamYellowCount + homeTeamYellowCount),
      goalCount:(guestTeamScore + homeTeamScore)
    });

    if(ogame.division) {
      documentUpdate.updateStatistics(Odivision, {_id: ogame.division}, {
        gameCount: 1,
        redCount: (guestTeamRedCount + homeTeamRedCount),
        yellowCount: (guestTeamYellowCount + homeTeamYellowCount),
        goalCount:(guestTeamScore + homeTeamScore)
      });
    }
  }

  var redPlayers;
  //for tournament game type
  if(ogame.gameType === ogameCons.TYPE_TOURNAMENT) {

    //goal can be scored by same player so update the goalCount in the loop
    ogame.goalRecords.map(function(goalRecord) {
      documentUpdate.updateStatistics(OtournamentPlayer, {user: goalRecord.player, tournament: ogame.tournament}, {goalCount: 1});
    });

    //one player gets only one red card so can be updated in batch
    redPlayers = ogame.redRecords.map(function(redRecord) {
      return redRecord.player;
    });
    //update red cards
    documentUpdate.updateStatistics(OtournamentPlayer, {user: {$in: redPlayers}, tournament: ogame.tournament}, {redCount: 1});

    //yellow Card can be get by same player so update the yellowCount in the loop
    ogame.yellowRecords.map(function(yellowRecord) {
      documentUpdate.updateStatistics(OtournamentPlayer, {user: yellowRecord.player, tournament: ogame.tournament}, {yellowCount: 1});
    });

    //update gameCount of tournament players
    OtournamentPlayer.find({tournament: ogame.tournament}).or([ {team: ogame.homeTeam}, {team: ogame.guestTeam} ]).then(function(tournamentPlayers) {
      var userIds = tournamentPlayers.map(function(tournamentPlayer) {
        return tournamentPlayer.user;
      });

      documentUpdate.updateStatistics(OtournamentPlayer, {user: {$in: userIds}, tournament: ogame.tournament}, 'gameCount', 1);

    }).catch(function(err) {
      console.log(err);
    });

  }

  var htgamePlayers = getPlayersForGame(ogame, 'htPlayers')
      .concat(getSubstitutedPlayers(ogame, 'homeTeam'))
      .concat(getPlayersForGame(ogame, 'htCheckins'))
      .concat(getStarters(ogame, 'homeTeam'));

  var gtgamePlayers = getPlayersForGame(ogame, 'gtPlayers')
      .concat(getSubstitutedPlayers(ogame, 'guestTeam'))
      .concat(getPlayersForGame(ogame, 'gtCheckins'))
      .concat(getStarters(ogame, 'guestTeam'));

  var gamePlayers = htgamePlayers
      .concat(gtgamePlayers)
      .concat(getPlayersForGame(ogame, 'redRecords'))
      .concat(getPlayersForGame(ogame, 'yellowRecords'))
      .concat(getPlayersForGame(ogame, 'goalRecords'));

  documentUpdate.updateStatistics(Oplayer, {user: {$in: gamePlayers}}, {gameCount: 1});

  documentUpdate.updateStatistics(Otmember, {user: {$in: htgamePlayers}, team: ogame.homeTeam}, {gameCount: 1});
  documentUpdate.updateStatistics(Otmember, {user: {$in: gtgamePlayers}, team: ogame.guestTeam}, {gameCount: 1});


  var getTeamByCode = function(code) {
    if(code === 'G') {
      return ogame.guestTeam;
    } else {
      return ogame.homeTeam;
    }
  };

  //goal can be scored by same player so update the goalCount in the loop
  ogame.goalRecords.map(function(goalRecord) {
    documentUpdate.updateStatistics(Oplayer, {user: goalRecord.player}, {goalCount: 1});
    documentUpdate.updateStatistics(Otmember, {user: goalRecord.player, team: getTeamByCode(goalRecord.team)}, {goalCount: 1});
  });

  //one player gets only one red card so can be updated in batch
  redPlayers = ogame.redRecords.map(function(redRecord) {
    documentUpdate.updateStatistics(Otmember, {user: redRecord.player, team: getTeamByCode(redRecord.team)}, {redCount: 1});
    return redRecord.player;
  });

  //update red cards
  documentUpdate.updateStatistics(Oplayer, {user: {$in: redPlayers}}, {redCount: 1});

  //yellow Card can be get by same player so update the yellowCount in the loop
  ogame.yellowRecords.map(function(yellowRecord) {
    documentUpdate.updateStatistics(Oplayer, {user: yellowRecord.player}, {yellowCount: 1});
    documentUpdate.updateStatistics(Otmember, {user: yellowRecord.player, team: getTeamByCode(yellowRecord.team)}, {yellowCount: 1});
  });

};

/**
 * Batch job name. Execute only this job with command: node batch-job -j recommendations
 * @type {string}
 */
exports.name = 'ogames';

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
    winCount: 0,
    lossCount: 0,
    tieCount: 0,
    yellowCount: 0,
    redCount: 0,
    gameCount: 0,
    goalCount: 0,
    score: 0,
    lossGoalCount: 0
  }};

  var tournamentUpdate = { $set:{
    yellowCount: 0,
    redCount: 0,
    gameCount: 0,
    goalCount: 0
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
          Oteam.update({}, update, updateOptions, cbFunction(cb));
        },
        function(cb) {
          OtournamentTeam.update({}, update, updateOptions, cbFunction(cb));
        },
        function(cb) {
          Odivision.update({}, tournamentUpdate, updateOptions, cbFunction(cb));
        },
        function(cb) {
          Otournament.update({}, tournamentUpdate, updateOptions, cbFunction(cb));
        },
        function(cb) {
          Oplayer.update({}, tournamentUpdate, updateOptions, cbFunction(cb));
        },
        function(cb) {
          Otmember.update({}, tournamentUpdate, updateOptions, cbFunction(cb));
        },
        function(cb) {
          OtournamentPlayer.update({}, tournamentUpdate, updateOptions, cbFunction(cb));
        }
    ], function(err, results) {
      Ogame.find().populate('tournament').then(function(ogames) {
        ogames.forEach(function(ogame) {
          exports.gameCompleted(ogame);
        });
      });
    });

};

/**
 * Time Interval in milliseconds
 * @type {number}
 */
exports.interval = 84600000;


