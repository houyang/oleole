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
    Odivision = mongoose.model('Odivision'),
    path = require('path'),
    process = require("child_process"),
    testData = require(path.resolve('./data/tests/user-data.json'));


/**
 * Globals
 */
var user, homeTeam, guestTeam, ogame, homePlayerUser, homePlayer, guestPlayerUser, guestPlayer;

describe('Ogame Job Test', function() {

  before(function () {
    user = new User(testData.user);

    homePlayerUser = new User(testData.player1);
    homePlayer = new Oplayer({user: homePlayerUser});

    guestPlayerUser = new User(testData.player2);
    guestPlayer = new Oplayer({user: guestPlayerUser});


    homeTeam = new Oteam({
      name: 'Oteam test 1',
      createdBy: user
    });
    guestTeam = new Oteam({
      name: 'Oteam test 2',
      createdBy: user
    });

    ogame = new Ogame({
      title: 'LIV vs MAN',
      description: 'LIV vs MAN',
      homeTeam: homeTeam,
      guestTeam: guestTeam,
      referees: [],
      htPlayers: [homePlayerUser],
      gtPlayers: [guestPlayerUser],
      redRecords: [{player: guestPlayerUser._id, team: 'G'}],
      goalRecords:[{player: homePlayerUser._id, team: 'H', time: Date.now()},
        {player: homePlayerUser._id, team: 'H', time:Date.now()+ 10000}],
      yellowRecords:[{player: homePlayerUser._id, team: 'H'}],
      signinType: 'Y',
      formation: {
        homeTeam: '4-4-2'
      },
      homeTeamScore: 1,
      guestTeamScore: 1,
      owner: user,
      status: 'C',
      createdBy: user
    });

    return Promise.all([Oteam.remove(), Ogame.remove(), Oplayer.remove(), User.remove()])
            .then(function() {
              return Promise.all([user.save(), homePlayerUser.save(), homePlayer.save(),
              guestPlayerUser.save(), guestPlayer.save()]);
            }).then(function() {
              return Promise.all([homeTeam.save(), guestTeam.save(), ogame.save()]);
            });
  });

  describe('Execute Game Job: Tie Game', function () {
    before(function(done) {
      this.timeout(2000);
      var gameJob = process.spawn('node',['batch-jobs.js','-j','ogames']);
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

    it('should update team stats', function () {
      return Oteam.find().where('_id').in([homeTeam._id, guestTeam._id]).then(function(oteams) {
        //game count should be updated
        should(oteams[0].gameCount).be.exactly(1);
        should(oteams[1].gameCount).be.exactly(1);

        //goalCount should be updated
        should(oteams[0].goalCount).be.exactly(1);
        should(oteams[1].goalCount).be.exactly(1);

        //tieCount should be updated
        should(oteams[0].tieCount).be.exactly(1);
        should(oteams[1].tieCount).be.exactly(1);
      });
    });
  });

  describe('Execute Game Job: Win Loss', function () {

    before(function(done) {
      this.timeout(2000);
      ogame.homeTeamScore = 2;
      ogame.guestTeamScore = 5;
      ogame.save().then(function(){
        var gameJob = process.spawn('node',['batch-jobs.js','-j','ogames']);
        setTimeout(function(){
          gameJob.kill('SIGINT');
          done();
        },1900);
        gameJob.stdout.on('data', function (data) {
          console.log(data.toString());
        });
      });

    });

    it('should update team stats', function () {
      return Oteam.find().where('_id').in([homeTeam._id, guestTeam._id]).then(function(oteams) {
        //game count should be updated

        var ht = oteams.filter(function(oteam) {
          return ogame.homeTeam.equals(oteam._id);
        }).reduce(function(prev, next) {
          return prev;
        });

        var gt = oteams.filter(function(oteam) {
          return ogame.guestTeam.equals(oteam._id);
        }).reduce(function(prev, next) {
          return prev;
        });

        should(ht.gameCount).be.exactly(1);
        should(gt.gameCount).be.exactly(1);

        //goalCount should be updated
        should(ht.goalCount).be.exactly(2);
        should(gt.goalCount).be.exactly(5);

        //tieCount should be updated
        should(ht.lossCount).be.exactly(1);
        should(gt.winCount).be.exactly(1);

        should(ht.lossGoalCount).be.exactly(5);
        should(gt.lossGoalCount).be.exactly(2);
      });
    });
  });

  describe('Execute Game Job:Stat for players', function () {

    before(function(done) {
      this.timeout(2000);
      ogame.save().then(function(){
        var gameJob = process.spawn('node',['batch-jobs.js','-j','ogames']);
        setTimeout(function(){
          gameJob.kill('SIGINT');
          done();
        },1900);
        gameJob.stdout.on('data', function (data) {
          console.log(data.toString());
        });
      });

    });

    it('should update team stats for home team Player', function () {
      return Oplayer.findOne({_id: homePlayer._id}).then(function(oplayer) {
        //game count should be updated

        should(oplayer.gameCount).be.exactly(1);
        //goalCount should not be updated
        should(oplayer.goalCount).be.exactly(2);

        should(oplayer.yellowCount).be.exactly(1);
      });
    });

    it('should update team stats for guest team Player', function () {
      return Oplayer.findOne({_id: guestPlayer}).then(function(oplayer) {
        //game count should be updated

        should(oplayer.gameCount).be.exactly(1);

        //goalCount should not be updated
        should(oplayer.goalCount).be.exactly(0);

        should(oplayer.redCount).be.exactly(1);
      });
    });
  });
});
