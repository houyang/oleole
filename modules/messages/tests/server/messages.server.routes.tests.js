'use strict';

var should = require('should'),
    request = require('supertest'),
    path = require('path'),
    _ = require('lodash'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Thread = mongoose.model('Thread'),
    Promise = require('promise'),
    helper = require(path.resolve('./modules/core/tests/server/helper')),
    moduleHelper = require('./module-helper'),
    express = require(path.resolve('./config/lib/express')),
    testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, volunteer, captain;

describe('Messages CRUD tests', function() {
  var defaultThread = {
    subject: 'Subject'
  };

  before(function() {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    volunteer = new User(testData.volunteer);
    captain = new User(testData.captain);

    return Promise.resolve(User.remove({}))
            .then(function() {
              return Promise.all([volunteer.save(), captain.save()]);
            });
  });

  var endRequest = helper.endRequest;

  var signIn = function(credentials) {
    return helper.signIn(agent, credentials);
  };

  var createThread = function(doc, expectedStatus) {
    return moduleHelper.createThread(agent, _.extend(defaultThread, doc), expectedStatus);
  };

  it('should add messages to a thread and load those messages', function() {
    return signIn(testData.volunteer).then(function() {
      return createThread({receivers: [String(captain._id)]});
    }).then(function(response) {
      var req1 = agent.post('/api/threads/' + response.body._id + '/messages')
          .send({body: 'Hey bro'})
          .expect(201);
      var req2 = agent.post('/api/threads/' + response.body._id + '/messages')
          .send({body: 'Hey bro again'})
          .expect(201);
      return Promise.all([Promise.resolve(response.body), endRequest(req1), endRequest(req2)]);
    }).then(function(response) {
      var req = agent.get('/api/threads/' + response[0]._id + '/messages')
          .expect(200);
      return endRequest(req);
    }).then(function(response) {
      response.body.total.should.be.exactly(2);
    });
  });
});
