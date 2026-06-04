'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Otournament = mongoose.model('Otournament'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  Odivision = mongoose.model('Odivision'),
  Ogame = mongoose.model('Ogame'),
  Oteam = mongoose.model('Oteam'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, director, coach, otournament, otournament2, odivision;

describe('Odivisions CRUD tests', function () {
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
      }).then(function() {
        return signIn(testData.director);
      }).then(function() {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'otournament test'
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otournament = res.body;
      }).then(function() {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'otournament2 test'
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otournament2 = res.body;
      });
  });

  beforeEach(function () {
    odivision = {
      title: 'odivision test'
    };
    return Odivision.remove({});
  });

  it('should create and read a division', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.tournament._id.should.be.exactly(String(otournament._id));

        var req = agent.get('/api/odivisions/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.tournament._id.should.be.exactly(String(otournament._id));
      });
  });

  it('should update a division', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.tournament._id.should.be.exactly(String(otournament._id));

        var req = agent.put('/api/odivisions/' + res.body._id)
          .send({title: 'odivision test update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.title.should.be.exactly('odivision test update');
      });
  });

  it('should update a division', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.tournament._id.should.be.exactly(String(otournament._id));

        var req = agent.put('/api/odivisions/' + res.body._id)
          .send({title: 'odivision test update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.title.should.be.exactly('odivision test update');
      });
  });

  it('should delete a division', function () {
    var divisionId;
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        divisionId = res.body._id;
        var req = agent.delete('/api/odivisions/' + divisionId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.delete('/api/odivisions/' + divisionId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should not allow to delete a division containing 1 or more games', function() {
    var divisionId;
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        divisionId = res.body._id;
        var ogame = new Ogame({title: 'Game Test 1', tournament: otournament._id, division: divisionId, owner: director._id, createdBy: director._id});
        return ogame.save();
      }).then(function () {
        var req = agent.delete('/api/odivisions/' + divisionId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Ogame');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a division containing 1 or more participating teams', function() {
    var divisionId;
    var oteam;
    return Promise.all([Oteam.remove(), signIn(testData.director)])
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);
        oteam = new Oteam({name: 'Oteam test', createdBy: director._id});

        return Promise.all([helper.endRequest(req), oteam.save()]);
      }).then(function(res) {
        divisionId = res[0].body._id;
        var otournamentTeam = new OtournamentTeam({team: oteam._id, tournament: otournament._id, division: divisionId});
        return otournamentTeam.save();
      }).then(function () {
        var req = agent.delete('/api/odivisions/' + divisionId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('OtournamentTeam');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should search divisions in a tournament', function () {
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send({title:'odivision2 test'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        var req = agent.post('/api/otournaments/' + otournament2._id + '/odivisions')
          .send({title:'odivision3 test'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/otournaments/' + otournament._id + '/odivisions')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.total.should.be.exactly(2);
      }).then(function() {
        var req = agent.get('/api/otournaments/' + otournament2._id + '/odivisions')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.total.should.be.exactly(1);
      }).then(function() {
        // test without pagination
        var req = agent.get('/api/otournaments/' + otournament._id + '/odivisions?pagination=0')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.should.be.lengthOf(2);
      });
  });

  it('should not allow anonymous to create a division', function () {
    var req = agent.get('/api/auth/signout');

    return helper.endRequest(req)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(401);

        return helper.endRequest(req);
      });
  });

  it('should not allow non-director to create a division', function () {
    return signIn(testData.coach)
      .then(function () {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send(odivision)
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should return not found for division whose tournament does not exist', function() {
    var tournamentId, divisionId;
    return signIn(testData.director)
      .then(function () {
        var req = agent.post('/api/otournaments')
          .send({
            title: 'otournament3 test'
          })
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentId = res.body._id;
        var req = agent.post('/api/otournaments/' + tournamentId + '/odivisions')
          .send(odivision)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        divisionId = res.body._id;
        return Otournament.remove({_id: tournamentId});
      }).then(function() {
        var req = agent.get('/api/odivisions/' + divisionId)
          .expect(404);

        return helper.endRequest(req);
      }).then(function() {
        return Odivision.findOne({_id: divisionId})
          .exec()
          .then(function(odivision) {
            should.not.exist(odivision);
          })
      });
  });
});
