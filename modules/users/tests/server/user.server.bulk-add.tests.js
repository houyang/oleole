'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  Promise = require('promise'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oteam = mongoose.model('Oteam'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  _ = require('lodash'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
var app, agent, director, testManager, testManagerCredentials, playerUser, player, playerCredentials, oteam, otournament, odivision;

process.env.NODE_ENV = 'test';

describe('User Bulk Add tests', function() {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function() {
    this.timeout(20000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    director = new User(testData.director);
    testManager = new User(_.extend({}, testData.user, {username: 'thisismanager123456', email: 'thisismanager123456@test.com'}));
    testManagerCredentials = testManager.toObject();
    playerUser = new User(testData.user);
    player = new Oplayer({user: playerUser});
    playerCredentials = playerUser.toObject();
    oteam = new Oteam({
      name: 'Oteam test',
      captains: [player],
      managers: [testManager._id],
      createdBy: testManager._id
    });

    return Promise.all([User.remove({}), Oplayer.remove({}), Oteam.remove({})])
      .then(function() {
        return Promise.all([director.save(), testManager.save(), playerUser.save(), player.save(), oteam.save()]);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'manager'})
          .expect(201);

        return helper.endRequest(req);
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
      });
  });

  beforeEach(function() {
    return User.remove({ _id: { $nin: [director._id, playerUser._id, testManager._id] } });
  });

  it('should check if authenticated', function() {
    var req = agent.get('/api/auth/signout');

    return helper.endRequest(req)
      .then(function() {
        var req = agent.post('/api/users')
          .send({
            targetType: 'odivision',
            target: 'asdfasfsadf',
            users: []
          })
          .expect(401);

        return helper.endRequest(req);
      });
  });

  it('should check if target exists', function() {
    return signIn(testData.director)
      .then(function() {
        var req = agent.post('/api/users')
          .send({
            targetType: 'odivision',
            target: 'asdfasfsadf',
            users: []
          })
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should add new players to a team', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/users')
          .send({
            targetType: 'oteam',
            target: oteam._id,
            users: [
              ['testuser1', 'testuser1@test.com', 'Test User 1', '1995-07-11', 'male','DL','8907','Test','User 1','7'],
              ['testuser2', 'testuser2@test.com', 'Test User 2', '1995-07-11', 'male']
            ]
          })
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.should.be.lengthOf(2);
        res.body[0].valid.should.be.exactly(true);
        res.body[0].jerseyNumber.should.be.exactly('7');
        res.body[1].valid.should.be.exactly(true);
      });
  });

  describe('Tournament Player Add Tests', function() {
    before(function() {
      return signIn(testManagerCredentials)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
            .send({oteam: oteam._id})
            .expect(201);

          return helper.endRequest(req);
        });
    });

    beforeEach(function() {
      return OtournamentPlayer.remove();
    });

    it('should check if team exists', function() {
      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/users')
            .send({
              targetType: 'odivision',
              target: odivision._id,
              oteam: 'asdfasfsadf',
              users: []
            })
            .expect(404);

          return helper.endRequest(req);
        });
    });

    it('should check if authorized', function() {
      return signIn(playerCredentials)
        .then(function() {
          var req = agent.post('/api/users')
            .send({
              targetType: 'odivision',
              target: odivision._id,
              oteam: oteam._id,
              users: []
            })
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should add new players to a tournament', function() {
      this.timeout(5000);
      return signIn(testManagerCredentials)
        .then(function() {
          var req = agent.post('/api/users')
            .send({
              targetType: 'odivision',
              target: odivision._id,
              oteam: oteam._id,
              users: [
                ['testuser1', 'testuser1@test.com', 'Test User 1', '1995-07-11', 'male'],
                ['testuser2', 'testuser2@test.com', 'Test User 2', '1995-07-11', 'female','','','','','10']
              ]
            })
          .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.should.be.lengthOf(2);
          res.body[0].valid.should.be.exactly(true);
          res.body[1].valid.should.be.exactly(true);
          res.body[1].jerseyNumber.should.be.exactly('10');
        });
    });
  });
});