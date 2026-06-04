'use strict';
'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
    mongoose = require('mongoose'),
    Promise = require('promise'),
    User = mongoose.model('User'),
    Oteam = mongoose.model('Oteam'),
    Ogame = mongoose.model('Ogame'),
    Oplayer = mongoose.model('Oplayer'),
    Otournament = mongoose.model('Otournament'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    OtournamentPlayer = mongoose.model('OtournamentPlayer'),
    Odivision = mongoose.model('Odivision'),
    path = require('path'),
    process = require("child_process"),
    tournamentTeamConstants = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
    testData = require(path.resolve('./data/tests/user-data.json'));


/**
 * Globals
 */
var user, team1, team2,tournamentTeam1,tournamentTeam2,division,tournament,
    playerUser1, playerUser2, player1, player2, tournamentPlayer1, tournamentPlayer2;

describe('Otournament Job Test', function() {

  before(function () {

    user = new User(testData.user);

    tournament = new Otournament({
      title: 'Otournament test',
      createdBy: user
    });

    division = new Odivision({
      title: 'Oteam test',
      tournament: tournament,
      groups: ['A', 'B']
    });

    team1 = new Oteam({
      name: 'Oteam test 1',
      createdBy: user
    });
    team2 = new Oteam({
      name: 'Oteam test 2',
      createdBy: user
    });

    tournamentTeam1 = new OtournamentTeam({
      team: team1,
      tournament: tournament,
      division: division,
      status: tournamentTeamConstants.TEAM_STATUS_ACTIVE
    });

    tournamentTeam2 = new OtournamentTeam({
      team: team2,
      tournament: tournament,
      division: division,
      status: tournamentTeamConstants.TEAM_STATUS_ACTIVE
    });

    playerUser1 = new User(testData.player1);
    player1 = new Oplayer({user: playerUser1});

    playerUser2 = new User(testData.player2);
    player2 = new Oplayer({user: playerUser2});

    tournamentPlayer1 = new OtournamentPlayer({
      user: playerUser1,
      team: team1,
      tournament: tournament,
      division: division,
      updatedBy: playerUser1,
      addedBy: playerUser1,
      status: tournamentTeamConstants.PLAYER_STATUS_ACTIVE,
      displayName: 'tournamentPlayer1'
    });

    tournamentPlayer2 = new OtournamentPlayer({
      user: playerUser2,
      team: team2,
      tournament: tournament,
      division: division,
      updatedBy: playerUser2,
      addedBy: playerUser2,
      status: tournamentTeamConstants.PLAYER_STATUS_ACTIVE,
      displayName: 'tournamentPlayer2'
    });

    return Promise.all([Otournament.remove(), User.remove(),
      Odivision.remove(), OtournamentTeam.remove(),
      OtournamentPlayer.remove(), Oteam.remove(),
      Oplayer.remove()])
        .then(function() {
          return Promise.all([tournament.save(),user.save(),
          team1.save(), team2.save(),
          tournamentTeam1.save(), tournamentTeam2.save(),
          division.save(), playerUser1.save(), playerUser2.save(),
          player1.save(), player2.save(), tournamentPlayer1.save(),
          tournamentPlayer2.save()]);
        });
  });

  describe('Execute Tournament Job', function () {
    before(function(done) {
      this.timeout(2000);
      var gameJob = process.spawn('node',['batch-jobs.js','-j','otournaments']);
      setTimeout(function(){
        gameJob.kill('SIGINT');
        done();
      },1900);
      gameJob.stdout.on('data', function (data) {
        console.log(data.toString());
      });
      gameJob.on('finish', function (code) {
        console.log('job finished');
      });
    });

    it('should update tournament stats', function () {
      return Otournament.findOne({_id: tournament}).then(function(tournament) {
        //game count should be updated
        should(tournament.teamCount).be.exactly(2);
        should(tournament.playerCount).be.exactly(2);
      });
    });

    it('should update division stats', function () {
      return Odivision.findOne({_id: division}).then(function(division) {
        //game count should be updated
        should(division.teamCount).be.exactly(2);
        should(division.playerCount).be.exactly(2);
      });
    });
  });
});
