'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oclub = mongoose.model('Oclub'),
  Oteam = mongoose.model('Oteam'),
  Ocmember = mongoose.model('Ocmember'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, testManager, testManagerCredentials, oclub;

describe('Oclubs CRUD tests', function () {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function () {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    testManager = new User(_.extend(testData.user, {username: 'thisismanager', email: 'thisismanager@test.com'}));
    testManagerCredentials = testManager.toObject();

    return Promise.resolve(User.remove({}))
      .then(function () {
        return Promise.resolve(testManager.save());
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
    oclub = {
      name: 'Oclub test',
      managers: [testManager._id]
    };
  });

  it('should create and read a club', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));

        res.body.imagePath.small.should.be.exactly('img/clubs/club_a48.jpg');
        var req = agent.get('/api/oclubs/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
      });
  });

  it('should update a club', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.put('/api/oclubs/' + res.body._id)
          .send({name: 'Oclub test Update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly('Oclub test Update');
      });
  });

  it('should delete a club', function () {
    var clubId;
    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        clubId = res.body._id;
        var req = agent.delete('/api/oclubs/' + clubId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function (res) {
        var req = agent.get('/api/oclubs/' + clubId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should not allow to delete a club with one or more teams', function() {
    var clubId;
    return Promise.all([signIn(testManagerCredentials), Oteam.remove()])
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        clubId = res.body._id;
        var oteam = new Oteam({name: 'Oteam test', createdBy: testManager, club: clubId});
        return oteam.save();
      }).then(function () {
        var req = agent.delete('/api/oclubs/' + clubId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Oteam');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a club with one or more members', function() {
    var clubId;
    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        clubId = res.body._id;
        var ocmember = new Ocmember({club: clubId, user: new User(), addedBy: testManager});
        return ocmember.save();
      }).then(function () {
        var req = agent.delete('/api/oclubs/' + clubId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Ocmember');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should find a club by keywords', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/oclubs')
        .query({keywords: 'test'})
        .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });

  it('should NOT find a club by keywords', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/oclubs')
          .query({keywords: 'testNOTFOUND'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(0);
      });
  });

  it('should find managed clubs of a manager', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/oclubs')
          .send(oclub)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/users/' + testManager._id + '/managed-clubs')
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });
  
  afterEach(function () {
    return Oclub.remove({});
  });
});