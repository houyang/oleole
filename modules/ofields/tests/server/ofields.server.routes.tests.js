'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Ofield = mongoose.model('Ofield'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, testManager, testManagerCredentials, ofield;

describe('Ofields CRUD tests', function () {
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
        return testManager.save();
      }).then(function () {
        return signIn(testManagerCredentials);
      }).then(function () {
        var req = agent.post('/api/users/me/roles')
        .send({role: 'manager'})
        .expect(201);
        return helper.endRequest(req);
      }).catch(function(err) {
          console.log(err);
        });
  });

  beforeEach(function () {
    ofield = {
      name: 'Ofield Name',
      description: 'Ofield Description'
    };
  });

  it('should create and read a field', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/ofields')
          .send(ofield)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        res.body.owner._id.should.be.exactly(String(testManager._id));

        res.body.imagePath.small.should.be.exactly('img/fields/field_b48.jpg');
        var req = agent.get('/api/ofields/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        res.body.owner._id.should.be.exactly(String(testManager._id));
      });
  });

  it('should update a field', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/ofields')
          .send(ofield)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        res.body.owner._id.should.be.exactly(String(testManager._id));
        var req = agent.put('/api/ofields/' + res.body._id)
          .send({name: 'Ofield test Update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly('Ofield test Update');
      });
  });

  it('should find a field by keywords', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/ofields')
          .send(ofield)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        res.body.owner._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/ofields')
        .query({keywords: 'Ofield'})
        .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });

  it('should NOT find a field by keywords', function () {

    return signIn(testManagerCredentials)
      .then(function () {
        var req = agent.post('/api/ofields')
          .send(ofield)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.createdBy._id.should.be.exactly(String(testManager._id));
        res.body.owner._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/ofields')
          .query({keywords: 'testNOTFOUND'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(0);
      });
  });
  
  afterEach(function () {
    return Ofield.remove({});
  });

  after(function() {
    return User.remove({});
  })
});