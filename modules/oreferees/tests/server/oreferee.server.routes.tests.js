'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oreferee = mongoose.model('Oreferee'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, testReferee, testReferee2, testReferee2Credentials;

describe('Oreferee CRUD tests', function() {
  var signIn = function(credentials) {
    return helper.signIn(agent, credentials);
  };


  before(function() {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    testReferee = new User(testData.user);
    testReferee2 = new User(_.extend({}, testData.user, {username: 'thisisreferee123456', email: 'thisisreferee123456@test.com'}));
    testReferee2Credentials = testReferee2.toObject();

    return Promise.resolve(User.remove({}))
      .then(function() {
        return Promise.all([testReferee.save(), testReferee2.save()]);
      }).then(function() {
        return signIn(testData.user);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: userCons.ROLE_REFEREE})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testReferee2Credentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: userCons.ROLE_REFEREE})
          .expect(201);

        return helper.endRequest(req);
      });
  });

  it('should read current user referee profile', function() {

    return signIn(testData.user)
      .then(function() {
        var req = agent.get('/api/oreferees/me')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.user._id.should.be.exactly(String(testReferee._id));
      });
  });

  it('should read referee profile from referee id', function() {
    return signIn(testData.user)
      .then(function() {
        var req = agent.get('/api/oreferees/me')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        var req = agent.get('/api/oreferees/' + res.body._id)
          .expect(200);
        return helper.endRequest(req);
      }).then(function(res) {
        res.body.user._id.should.be.exactly(String(testReferee._id));
      });
  });

  it('should update current user oreferee profile', function() {
    return signIn(testData.user)
      .then(function() {
        var req = agent.put('/api/oreferees/me')
          .send({statement: 'I am awesome'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.statement.should.be.exactly('I am awesome');
      });
  });

  it('should not allow one referee to update another referee profile', function() {
    return signIn(testData.user)
      .then(function() {
        return Oreferee.findOne({user: testReferee2._id});
      })
      .then(function(referee) {
        var req = agent.put('/api/oreferees/' + referee._id)
          .send({statement: 'I am awesome'})
          .expect(403);

        return helper.endRequest(req);
      });
  });
});