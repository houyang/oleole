'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oreferee = mongoose.model('Oreferee'),
  Oplayer = mongoose.model('Oplayer'),
  Oteam = mongoose.model('Oteam'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  Ofield = mongoose.model('Ofield'),
  Ogame = mongoose.model('Ogame'),
  Otmember = mongoose.model('Otmember'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  gameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app,
  agent,
  director,
  director2,
  director2Credentials,
  testManager1,
  testManager1Credentials,
  testManager2,
  testManager2Credentials,
  testManager3,
  testManager3Credentials,
  otournament,
  odivision,
  oteam1,
  oteam2,
  oteam3,
  ogame,
  ogame2,
  player,
  player2,
  player2Credentials,
  refereeUser,
  referee,
  ofield,
  otmember;

describe('Ogames tests', function() {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function () {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    director = new User(testData.director);
    director2 = new User(_.extend({}, testData.director, {username: 'thisisdirector2', email: 'thisisdirector2@test.com'}));
    director2Credentials = director2.toObject();
    testManager1 = new User(_.extend({}, testData.user, {username: 'thisismanager1', email: 'thisismanager1@test.com'}));
    testManager1Credentials = testManager1.toObject();
    testManager2 = new User(_.extend({}, testData.user, {username: 'thisismanager2', email: 'thisismanager2@test.com'}));
    testManager2Credentials = testManager2.toObject();
    testManager3 = new User(_.extend({}, testData.user, {username: 'thisismanager3', email: 'thisismanager3@test.com'}));
    testManager3Credentials = testManager3.toObject();
    player = new Oplayer({user: new User(testData.player)});
    player2 = new Oplayer({user: new User(_.extend({}, testData.player, {username: 'thisisplayer2', email: 'thisiplayer2@test.com'}))})
    player2Credentials = player2.user.toObject();
    refereeUser = new User(testData.referee);
    referee = new Oreferee({user: refereeUser});
    oteam1 = new Oteam({
      name: 'Liverpool',
      captains: [],
      headCoach: testManager1._id,
      createdBy: testManager1._id,
      managers:[testManager1._id]
    });
    oteam2 = new Oteam({
      name: 'Chelsea',
      captains: [],
      headCoach: testManager2._id,
      createdBy: testManager2._id,
      managers:[testManager2._id]
    });
    oteam3 = new Oteam({
      name: 'Tottenham',
      captains: [],
      headCoach: testManager2._id,
      createdBy: testManager2._id,
      managers:[testManager2._id]
    });
    ofield = new Ofield({name: 'Anfield', createdBy: director, owner: director});
    otmember = new Otmember({
      user: player.user,
      player: player,
      team: oteam1,
      status: otmemberCons.STATUS_ACTIVE,
      addedBy: testManager1
    });
    ogame = {
      title: 'LIV vs MAN',
      description: 'LIV vs MAN',
      field: ofield,
      homeTeam: oteam1._id,
      guestTeam: oteam2._id,
      referees: [refereeUser],
      signinType: 'Y'
    };

    ogame2 = {
      title: 'LIV vs MAN',
      description: 'LIV vs MAN',
      field: ofield,
      homeTeam: oteam2._id,
      guestTeam: oteam3._id,
      referees: [refereeUser],
      signinType: 'Y'
    };

    return Promise.all([
      User.remove({}),
      Oplayer.remove({}),
      Oreferee.remove({}),
      Oteam.remove({}),
      Ofield.remove({}),
      Otmember.remove({}),
      OtournamentPlayer.remove({})
    ]).then(function() {
      return Promise.all([
        director.save(),
        director2.save(),
        testManager1.save(),
        testManager2.save(),
        testManager3.save(),
        player.user.save(),
        player.save(),
        player2.user.save(),
        player2.save(),
        refereeUser.save(),
        referee.save(),
        oteam1.save(),
        oteam2.save(),
        oteam3.save(),
        ofield.save(),
        otmember.save()
        ]);
    }).then(function() {
      return signIn(testData.director);
    }).then(function() {
      var req = agent.post('/api/otournaments')
        .send({title: 'otournament test'})
        .expect(201);

      return helper.endRequest(req);
    }).then(function(res) {
      otournament = res.body;
    }).then(function() {
      var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
        .send({title: 'odivision test'})
        .expect(201);

      return helper.endRequest(req);
    }).then(function(res) {
      odivision = res.body;
    }).then(function() {
      return signIn(testManager1Credentials);
    }).then(function() {
      var req = agent.post('/api/users/me/roles')
        .send({role: 'manager'})
        .expect(201);

      return helper.endRequest(req);
    }).then(function() {
      return signIn(testManager2Credentials);
    }).then(function() {
      var req = agent.post('/api/users/me/roles')
        .send({role: 'manager'})
        .expect(201);

      return helper.endRequest(req);
    }).then(function() {
      var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
        .send({oteam: oteam2._id})
        .expect(201);

      return helper.endRequest(req);
    }).then(function(res) {
      var req = agent.post('/api/otournament-participations/' + res.body._id + '/oplayers')
        .send({oplayer: player2._id})
        .expect(201);

      return helper.endRequest(req);
    }).then(function() {
      var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
        .send({oteam: oteam3._id})
        .expect(201);

      return helper.endRequest(req);
    });
  });

  describe('CRUD tests', function() {
    beforeEach(function() {
      return Ogame.remove({});
    });



    it('should allow home team manager to create and update a pickup game', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.createdBy._id.should.be.exactly(String(testManager1._id));
          res.body.gameType.should.be.exactly(gameCons.TYPE_PICKUP);
          res.body.status.should.be.exactly(gameCons.GAME_SCHEDULED);

          var req = agent.put('/api/ogames/' + res.body._id)
            .send({title: 'new title'})
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.title.should.be.exactly('new title');
        });
    });

    it('should allow away team manager to create a pickup game', function() {
      return signIn(testManager2Credentials)
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.createdBy._id.should.be.exactly(String(testManager2._id));
          res.body.gameType.should.be.exactly(gameCons.TYPE_PICKUP);
          res.body.status.should.be.exactly(gameCons.GAME_SCHEDULED);

          var req = agent.put('/api/ogames/' + res.body._id)
            .send({title: 'new title'})
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.title.should.be.exactly('new title');
        });
    });

    it('should not allow non-user to create a pickup game', function() {
      return helper.endRequest(agent.get('/api/auth/signout'))
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(401);

          return helper.endRequest(req);
        });
    });

    it('should not allow non-manager to create a pickup game', function() {
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should not allow non-manager/non-user to update a pickup game', function() {
      var ogameId;
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          return signIn(testData.director);
        }).then(function() {
          var req = agent.put('/api/ogames/' +ogameId)
            .send({title: 'new title'})
            .expect(403);

          return helper.endRequest(req);
        }).then(function() {
          return helper.endRequest(agent.get('/api/auth/signout'));
        }).then(function() {
          var req = agent.put('/api/ogames/' + ogameId)
            .send({title: 'new title'})
            .expect(401);

          return helper.endRequest(req);
        });
    });

    it('should not allow outside team manager to create a pickup game', function() {
      return signIn(testManager3Credentials)
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should allow tournament director to create a tournament game', function() {
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.createdBy._id.should.be.exactly(String(director._id));
          res.body.gameType.should.be.exactly(gameCons.TYPE_TOURNAMENT);
          res.body.status.should.be.exactly(gameCons.GAME_SCHEDULED);
        });
    });

    it('should allow tournament director to bulk add tournament games', function() {
      this.timeout(5000);
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send([
              ogame2,
              {
                title: 'MAN vs LIV',
                description: 'MAN vs LIV',
                field: ofield,
                homeTeam: oteam2._id,
                guestTeam: oteam3._id
              },
              ['MAN vs LIV Auto', new Date(), oteam2._id, oteam3._id],
              {},
              {
                title: 'MAN vs LIV',
                gameType: gameCons.TYPE_PICKUP
              },
              {
                title: 'MAN vs MAN',
                homeTeam: oteam2._id,
                guestTeam: oteam2._id
              },
              {
                title: 'CHE vs TOT',
                description: 'CHE vs TOT',
                field: ofield,
                homeTeam: 'Chelsea ',
                guestTeam: ' Tottenham'
              },
              {
                title: 'CHE vs TOT',
                description: 'CHE vs TOT',
                field: ofield,
                homeTeam: 'Chel',
                guestTeam: ' Tottenham'
              }
            ])
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body[0].valid.should.be.exactly(true);
          res.body[1].valid.should.be.exactly(true);
          res.body[2].valid.should.be.exactly(true);
          res.body[3].valid.should.be.exactly(false);
          res.body[4].valid.should.be.exactly(false);
          res.body[5].valid.should.be.exactly(false);
          res.body[6].valid.should.be.exactly(true);
          res.body[7].valid.should.be.exactly(false);

          res.body[2].ogame.title.should.be.exactly('MAN vs LIV Auto');
          res.body[2].ogame.homeTeam._id.should.be.exactly(String(oteam2._id));
          res.body[2].ogame.guestTeam._id.should.be.exactly(String(oteam3._id));

          res.body[6].ogame.homeTeam._id.should.be.exactly(String(oteam2._id));
          res.body[6].ogame.guestTeam._id.should.be.exactly(String(oteam3._id));
        })
    });

    it('should not allow director to create a division pickup game', function() {
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(_.extend({gameType: gameCons.TYPE_PICKUP}, ogame))
            .expect(400);

          return helper.endRequest(req);
        })
    });

    it('should not allow non-director to create a tournament game', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should not allow non-user to create a tournament game', function() {
      return helper.endRequest(agent.get('/api/auth/signout'))
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(401);

          return helper.endRequest(req);
        });
    });

    it('should not allow another tournament director to create a tournament game', function() {
      return signIn(director2Credentials)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should not allow non-director/non-user to update a tournament game', function() {
      var ogameId;
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          return signIn(testManager1Credentials);
        }).then(function() {
          var req = agent.put('/api/ogames/' +ogameId)
            .send({title: 'new title'})
            .expect(403);

          return helper.endRequest(req);
        }).then(function() {
          return helper.endRequest(agent.get('/api/auth/signout'));
        }).then(function() {
          var req = agent.put('/api/ogames/' + ogameId)
            .send({title: 'new title'})
            .expect(401);

          return helper.endRequest(req);
        });
    });

    it('should return 403 if director tries to update a pickupgame with no homeTeam and guestTeam', function() {
      var ogameId;
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/ogames')
            .send({title: 'LIV vs MAN', field: ofield})
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          return signIn(testData.director);
        }).then(function() {
          var req = agent.put('/api/ogames/' +ogameId)
            .send({title: 'new title'})
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should allow referee to complete game', function() {
      var ogameId;
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);
          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          return signIn(testData.referee);
        }).then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/complete')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.status.should.be.exactly(gameCons.GAME_COMPLETED);

          var req = agent.get('/api/oteams/' + res.body.homeTeam._id)
              .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.gameCount.should.be.exactly(1);
        });
    });

    it('should not allow non-user to complete game', function() {
      var ogameId;
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          return helper.endRequest(agent.get('/api/auth/signout'));
        }).then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/complete')
            .expect(401);

          return helper.endRequest(req);
        });
    });

    it('should allow a tournament director to complete tournament game', function() {
      var ogameId;
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          var req = agent.post('/api/ogames/' + ogameId + '/complete')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.status.should.be.exactly(gameCons.GAME_COMPLETED);
        });
    });

    it('should allow a tournament director to cancel tournament game', function() {
      var ogameId;
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
          var req = agent.post('/api/ogames/' + ogameId + '/cancel')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.status.should.be.exactly(gameCons.GAME_CANCELLED);
        });
    });
  });// END of CRUD tests

  describe('non-tournament game, player signup tests', function() {
    var ogameId;

    before(function() {
      return Promise.all([Ogame.remove({}), signIn(testManager1Credentials)])
        .then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
        });
    });

    it('should not allow player to sign up if player is not part of a team', function() {
      return signIn(player2Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam2._id})
            .expect(400);
          return helper.endRequest(req);
        });
    });

    it('should allow player to sign up', function() {
      return signIn(testData.player)
        .then(function () {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam1._id})
            .expect(200);
          return helper.endRequest(req);
        }).then(function (res) {
          var req = agent.get('/api/ogames/' + ogameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function (res) {
          res.body.htSignups.should.be.lengthOf(1);
          res.body.htSignups[0]._id.should.be.exactly(String(player.user._id));
        });
    });

    it('should allow player to sign out', function() {
      return signIn(testData.player)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam1._id})
            .expect(200);
          return helper.endRequest(req);
        }).then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signout')
            .expect(200);
          return helper.endRequest(req);
        }).then(function() {
          var req = agent.get('/api/ogames/' + ogameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          res.body.htSignups.should.be.lengthOf(0);
        });
    });
  });

  describe('Team Game Detail Tests', function() {
    var ogameId;

    beforeEach(function() {
      return Promise.all([Ogame.remove({}), signIn(testData.director)])
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send({
              title: 'LIV vs MAN',
              description: 'LIV vs MAN',
              field: ofield,
              homeTeam: oteam1._id,
              guestTeam: oteam2._id,
              referees: [refereeUser],
              signinType: 'Y',
              htPlayers: [player.user],
              gtPlayers: [player2.user],
              startingTeam: {
                homeTeam: [player.user],
                guestTeam: [player2.user]
              },
              substitutions: {
                homeTeam: [{
                  //TODO replace with a diff player
                  replaced: player.user,
                  replacedBy: player.user,
                  time: 40
                }],
                //TODO replace with a diff playe
                guestTeam: [{
                  replaced: player2.user,
                  replacedBy: player2.user,
                  time: 60
                }]
              }
            })
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
        });
    });

    it('should not allow non-user to access', function() {
      return helper.endRequest(agent.get('/api/auth/signout'))
        .then(function() {
          var req = agent.put('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_HOME)
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should allow team manager to update and read home team game details', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.put('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_HOME)
            .send({formation: '4-5-1'})
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.formation.should.be.exactly('4-5-1');
          res.body.team._id.should.be.exactly(String(oteam1._id));
          res.body.players.should.be.lengthOf(1);
          res.body.players[0]._id.should.be.exactly(String(player.user._id));
          res.body.startingTeam.should.be.lengthOf(1);
          res.body.startingTeam[0]._id.should.be.exactly(String(player.user._id));
          res.body.substitutions.should.be.lengthOf(1);
          res.body.substitutions[0].replaced._id.should.be.exactly(String(player.user._id));
          res.body.substitutions[0].replacedBy._id.should.be.exactly(String(player.user._id));
          res.body.substitutions[0].time.should.be.exactly(40);

          var req = agent.get('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_HOME)
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.formation.should.be.exactly('4-5-1');
          res.body.team._id.should.be.exactly(String(oteam1._id));
        });
    });


    it('should allow team manager to update and read guest team game details', function() {
      return signIn(testManager2Credentials)
        .then(function() {
          var req = agent.put('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_GUEST)
            .send({formation: '4-6-0'})
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.formation.should.be.exactly('4-6-0');
          res.body.team._id.should.be.exactly(String(oteam2._id));
          res.body.players.should.be.lengthOf(1);
          res.body.players[0]._id.should.be.exactly(String(player2.user._id));
          res.body.startingTeam.should.be.lengthOf(1);
          res.body.startingTeam[0]._id.should.be.exactly(String(player2.user._id));
          res.body.substitutions.should.be.lengthOf(1);
          res.body.substitutions[0].replaced._id.should.be.exactly(String(player2.user._id));
          res.body.substitutions[0].replacedBy._id.should.be.exactly(String(player2.user._id));

          var req = agent.get('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_GUEST)
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.formation.should.be.exactly('4-6-0');
          res.body.team._id.should.be.exactly(String(oteam2._id));
        });
    });

    it('should not allow one team manager to update another team game details', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.put('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_GUEST)
            .send({formation: '4-6-0'})
            .expect(403);

          return helper.endRequest(req);
        }).then(function() {
          return signIn(testManager2Credentials);
        }).then(function() {
          var req = agent.put('/api/ogames/' + ogameId + '/oteams/' + gameCons.TEAM_HOME)
            .send({formation: '4-6-0'})
            .expect(403);

          return helper.endRequest(req);
        });
    });
  });

  describe('tournament game, player signup tests', function() {
    var ogameId;

    before(function() {
      return Promise.all([Ogame.remove({}), signIn(testData.director)])
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          ogameId = res.body._id;
        });
    });

    it('should not allow non-user to sign up', function() {
      return helper.endRequest(agent.get('/api/auth/signout'))
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam1})
            .expect(401);
          return helper.endRequest(req);
        });
    });

    it('should not allow non-player to sign up', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam1})
            .expect(403);
          return helper.endRequest(req);
        });
    });

    it('should allow player to sign up', function() {
      return signIn(player2Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam2._id})
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          var req = agent.get('/api/ogames/' + ogameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          res.body.gtSignups.should.be.lengthOf(1);
          res.body.gtSignups[0]._id.should.be.exactly(String(player2.user._id));
        });
    });

    it('should not allow player to sign up if player is not part of a tournament', function() {
      return signIn(testData.player)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam2._id})
            .expect(400);
          return helper.endRequest(req);
        });
    });

    it('should check if player is signed up before sign out', function() {
      return signIn(testData.player)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signout')
            .expect(400);
          return helper.endRequest(req);
        });
    });

    it('should allow player to sign out', function() {
      return signIn(player2Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signup')
            .send({team: oteam2._id})
            .expect(200);
          return helper.endRequest(req);
        }).then(function() {
          var req = agent.post('/api/ogames/' + ogameId + '/signout')
            .expect(200);
          return helper.endRequest(req);
        }).then(function() {
          var req = agent.get('/api/ogames/' + ogameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          res.body.htSignups.should.be.lengthOf(0);
        });
    });
    
  });

  describe('checkIn tests', function() {
    var tournamentGameId, pickUpGameId;

    before(function() {
      return Promise.all([Ogame.remove(), signIn(testData.director)])
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          tournamentGameId = res.body._id;
          return signIn(testManager1Credentials);
        }).then(function() {
          var req = agent.post('/api/ogames')
            .send(ogame)
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          pickUpGameId = res.body._id;
        });
    });

    it('should allow referee to checkin players for tournament game', function() {
      return signIn(testData.referee)
        .then(function() {
          var req = agent.post('/api/ogames/' + tournamentGameId + '/check-in')
            .send({team: oteam2._id, player: String(player2.user._id)})
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          var req = agent.get('/api/ogames/' + tournamentGameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          res.body.gtCheckins.should.be.lengthOf(1);
          res.body.gtCheckins[0]._id.should.be.exactly(String(player2.user._id));
        });
    });

    it('should not allow manager/player to checkin players during tournament game', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + tournamentGameId + '/check-in')
            .send({team: oteam2._id, player: String(player2.user._id)})
            .expect(403);
          return helper.endRequest(req);
        }).then(function(res) {
          return signIn(player2Credentials);
        }).then(function() {
          var req = agent.post('/api/ogames/' + tournamentGameId + '/check-in')
            .send({team: oteam2._id, player: String(player2.user._id)})
            .expect(403);
          return helper.endRequest(req);
        });
    });

    it('should allow manager to checkin players during non-tournament game', function() {
      return signIn(testManager1Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + pickUpGameId + '/check-in')
            .send({team: oteam1._id, player: String(player.user._id)})
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          var req = agent.get('/api/ogames/' + pickUpGameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          res.body.htCheckins.should.be.lengthOf(1);
          res.body.htCheckins[0]._id.should.be.exactly(String(player.user._id));
        });
    });

    it('should not allow referee to checkin players during non-tournament game', function() {
      return signIn(testData.referee)
        .then(function() {
          var req = agent.post('/api/ogames/' + pickUpGameId + '/check-in')
            .send({team: oteam1._id, player: String(player.user._id)})
            .expect(403);
          return helper.endRequest(req);
        });
    });

    it('should allow home team player to checkin himself', function() {
      return signIn(testData.player)
        .then(function() {
          var req = agent.post('/api/ogames/' + pickUpGameId + '/check-in')
            .send({team: oteam1._id, player: String(player.user._id)})
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          var req = agent.get('/api/ogames/' + pickUpGameId)
            .expect(200);
          return helper.endRequest(req);
        }).then(function(res) {
          res.body.htCheckins.should.be.lengthOf(1);
          res.body.htCheckins[0]._id.should.be.exactly(String(player.user._id));
        });
    });

    it('should check if player is part of team while checking in himself', function() {
      return signIn(player2Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + pickUpGameId + '/check-in')
            .send({team: oteam2._id, player: String(player2.user._id)})
            .expect(403);
          return helper.endRequest(req);
        });
    });

    it('should allow one player to checkin somebody else', function() {
      return signIn(player2Credentials)
        .then(function() {
          var req = agent.post('/api/ogames/' + pickUpGameId + '/check-in')
            .send({team: oteam1._id, player: String(player.user._id)})
            .expect(403);
          return helper.endRequest(req);
        });
    });
  });
  
});
