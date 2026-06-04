'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, testPlayer, testPlayer2, testPlayer2Credentials;

describe('Oplayers CRUD tests', function() {
  var signIn = function(credentials) {
    return helper.signIn(agent, credentials);
  };


  before(function() {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    testPlayer = new User(testData.user);
    testPlayer2 = new User(_.extend({}, testData.user, {username: 'thisisplayer123456', email: 'thisisplayer123456@test.com'}));
    testPlayer2Credentials = new User(_.extend({}, testData.user, {username: 'thisisplayer123456', email: 'thisisplayer123456@test.com'}));

    return Promise.resolve(User.remove({}))
      .then(function() {
        return Promise.all([testPlayer.save(), testPlayer2.save()]);
      }).then(function() {
        return signIn(testData.user);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'player'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testPlayer2Credentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'player'})
          .expect(201);

        return helper.endRequest(req);
      });
  });

  it('should read current user player profile', function() {

    return signIn(testData.user)
      .then(function() {
        var req = agent.get('/api/oplayers/me')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.user._id.should.be.exactly(String(testPlayer._id));
      });
  });

  it('should read player profile from player id', function() {
    return signIn(testData.user)
      .then(function() {
        var req = agent.get('/api/oplayers/me')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        var req = agent.get('/api/oplayers/' + res.body._id)
          .expect(200);
        return helper.endRequest(req);
      }).then(function(res) {
        res.body.user._id.should.be.exactly(String(testPlayer._id));
      });
  });

  it('should update current user player profile', function() {
    return signIn(testData.user)
      .then(function() {
        var req = agent.put('/api/oplayers/me')
          .send({statement: 'I am awesome'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.statement.should.be.exactly('I am awesome');
      });
  });

  it('should not allow one player to update another player profile', function() {
    return signIn(testData.user)
      .then(function() {
        return Oplayer.findOne({user: testPlayer2._id});
      })
      .then(function(player) {
        var req = agent.put('/api/oplayers/' + player._id)
          .send({statement: 'I am awesome'})
          .expect(403);

        return helper.endRequest(req);
      });
  });
});