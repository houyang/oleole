'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  Ogame = mongoose.model('Ogame'),
  Oteam = mongoose.model('Oteam'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, director, coach, otournament;

describe('Otournaments CRUD tests', function () {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function () {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    director = new User(testData.director);
    coach = new User(testData.coach);

    return Promise.resolve(User.remove({}))
      .then(function() {
        return Promise.all([director.save(), coach.save()]);
      });
  });

  beforeEach(function () {
    otournament = {
      title: 'otournament test'
    };
  });

  afterEach(function () {
    return Otournament.remove({});
  });

  it('should create and read a tournament', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {

        var req = agent.get('/api/otournaments/' + res.body._id)
          .expect(200);

        return Promise.all([helper.endRequest(req), Otournament.findOne({_id: res.body._id}).exec()]);
      }).then(function (res) {
        res[1].createdBy.equals(director._id).should.be.exactly(true);
        res[1].directors.should.be.lengthOf(1);
        res[1].directors[0].equals(director._id).should.be.exactly(true);
      });
  });

  it('should not allow anonymous to create a tournament', function () {
    var req = agent.get('/api/auth/signout');

    return helper.endRequest(req)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(401);

        return helper.endRequest(req);
      });
  });

  it('should not allow non-director to create a tournament', function () {
    return signIn(testData.coach)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should update a tournament', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.put('/api/otournaments/' + res.body._id)
          .send({title: 'Otournament test Update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.title.should.be.exactly('Otournament test Update');
      });
  });

  it('should delete a tournament', function() {
    var tournamentId;
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        tournamentId = res.body._id;
        var req = agent.delete('/api/otournaments/' + tournamentId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/otournaments/' + tournamentId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should not allow to delete a tournament containing multiple divisions', function() {
    var tournamentId;
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentId = res.body._id;
        var division = new Odivision({title: 'Division Test 1', tournament: tournamentId});
        return division.save();
      }).then(function () {
        var req = agent.delete('/api/otournaments/' + tournamentId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Odivision');
        res.body.errorMeta.count.should.be.exactly(2);
      });
  });

  it('should not allow to delete a tournament containing 1 or more games', function() {
    var tournamentId;
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentId = res.body._id;
        var ogame = new Ogame({title: 'Game Test 1', tournament: tournamentId, owner: director._id, createdBy: director._id});
        return ogame.save();
      }).then(function (res) {
        var req = agent.delete('/api/otournaments/' + tournamentId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Ogame');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a tournament containing 1 or more participating teams', function() {
    var tournamentId;
    var oteam;
    return Promise.all([Oteam.remove(), signIn(testData.director)])
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        oteam = new Oteam({name: 'Oteam test', createdBy: director._id});

        return Promise.all([helper.endRequest(req), oteam.save()]);
      }).then(function(res) {
        tournamentId = res[0].body._id;
        return Odivision.findOne({tournament: tournamentId})
          .exec();
      }).then(function(odivision) {
        var otournamentTeam = new OtournamentTeam({team: oteam._id, tournament: tournamentId, division: odivision._id});
        return otournamentTeam.save();
      }).then(function (res) {
        var req = agent.delete('/api/otournaments/' + tournamentId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('OtournamentTeam');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should find tournaments by keywords', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'SOME RANDOM Tornament'
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/otournaments')
          .query({keywords: 'test'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceOf(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });

  it('should not find tournaments when keyword does not exist', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/otournaments')
          .query({keywords: 'SOME_RANDOM_KEYBOARD'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceOf(Object);
        res.body.should.have.property('data').with.lengthOf(0);
      });
  });

  it('should find all tournaments', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send(otournament)
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'SOME RANDOM Tornament'
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/otournaments')
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceOf(Object);
        res.body.should.have.property('data').with.lengthOf(2);
      });
  });

  it('should find otournaments by address', function () {
    this.timeout(5000);
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'SOME RANDOM Tornament',
            location: {
              country: 'CHN'
            }
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'SOME RANDOM Tornament',
            location: {
              country: 'USA'
            }
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/otournaments')
          .query({country: 'CHN'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceOf(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      }).then(function (res) {
        var req = agent.get('/api/otournaments')
          .query({country: 'USA'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceOf(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });
});
