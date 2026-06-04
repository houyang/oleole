'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oteam = mongoose.model('Oteam'),
  Ogame = mongoose.model('Ogame'),
  Otmember = mongoose.model('Otmember'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, captainUser, captainPlayer, captainCredentials, testManager, testManagerCredentials, oteam;

describe('Oteams CRUD tests', function () {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function () {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    captainUser = new User(testData.user);
    captainPlayer = new Oplayer({user: captainUser});
    captainCredentials = captainUser.toObject();
    testManager = new User(_.extend(testData.user, {username: 'thisismanager', email: 'thisismanager@test.com'}));
    testManagerCredentials = testManager.toObject();

    return Promise.resolve(User.remove({}))
      .then(function () {
        return Promise.resolve([captainUser.save(), testManager.save()]);
      }).then(function () {
        return signIn(captainCredentials);
      }).then(function () {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'player'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        return signIn(testManagerCredentials);
      }).then(function () {
        var req = agent.post('/api/users/me/roles')
        .send({role: 'manager'})
        .expect(201);

        return helper.endRequest(req);
      });
  });

  beforeEach(function () {
    oteam = {
      name: 'Oteam test',
      captains: [captainPlayer.user._id]
    };
  });

  it('should create and read a team', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));

        res.body.imagePath.small.should.be.exactly('img/teams/team_a48.jpg');
        var req = agent.get('/api/oteams/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
      });
  });

  it('should update a team', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.put('/api/oteams/' + res.body._id)
          .send({name: 'Oteam test Update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly('Oteam test Update');
      });
  });

  it('should delete a team', function() {
    var teamId;
    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        teamId = res.body._id;
        var req = agent.delete('/api/oteams/' + teamId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/oteams/' + teamId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should not allow to delete a team participating in games', function() {
    var teamId, ogame;
    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        teamId = res.body._id;
        ogame = new Ogame({title: 'Game Test 1', homeTeam: teamId, createdBy: testManager._id, owner: testManager._id});
        return ogame.save();
      }).then(function () {
        var req = agent.delete('/api/oteams/' + teamId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Ogame');
        res.body.errorMeta.count.should.be.exactly(1);
        ogame.homeTeam = null;
        ogame.guestTeam = teamId;
        return ogame.save();
      }).then(function () {
        var req = agent.delete('/api/oteams/' + teamId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Ogame');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a team with players', function() {
    var teamId;
    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        teamId = res.body._id;
        var otmember = new Otmember({user: captainUser, team: teamId, addedBy: testManager._id});
        return otmember.save();
      }).then(function () {
        var req = agent.delete('/api/oteams/' + teamId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Otmember');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a team participating in tournaments', function() {
    var teamId;
    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        teamId = res.body._id;
        var otournamentTeam = new OtournamentTeam({team: teamId, tournament: new Otournament(), division: new Odivision()});
        return otournamentTeam.save();
      }).then(function () {
        var req = agent.delete('/api/oteams/' + teamId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('OtournamentTeam');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });


  it('should find a team by keywords', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/oteams')
        .query({keywords: 'test'})
        .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });

  it('should NOT find a team by keywords', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/oteams')
          .query({keywords: 'testNOTFOUND'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(0);
      });
  });

  it('should find managed teams of a manager', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oteams')
          .send(oteam)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/users/' + testManager._id + '/managedTeams')
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });
  
  afterEach(function () {
    return Oteam.remove({});
  });
});