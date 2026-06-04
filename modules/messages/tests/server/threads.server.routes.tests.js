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

describe('Threads CRUD tests', function() {
  var defaultThread = {
    subject: 'Subject'
  };

  before(function() {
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

  var loadThread = function(threadId) {
    return moduleHelper.loadThread(agent, threadId);
  };

  it('should not allow unauthenticated user to create thread', function() {
    return createThread({}, 401);
  });

  it('should create new thread', function() {
    return signIn(testData.volunteer).then(function() {
      return createThread({receivers: [String(captain._id)]});
    }).then(function(response) {
      response.body.isViewed.should.be.exactly(true);
      response.body.receivers.should.be.lengthOf(1);
      response.body.receivers[0].should.be.exactly(String(captain._id));
      response.body.createdBy._id.should.be.exactly(String(volunteer._id));

      return Promise.all([Promise.resolve(response), loadThread(response.body._id)])
    }).then(function(res) {
      res[0].body._id.should.be.exactly(res[1].body._id);
    });
  });

  var assertUnreadCount = function(count) {
    var req = agent.get('/api/threads/unread-count')
        .expect(200);

    return endRequest(req).then(function(response) {
      response.body.total.should.be.exactly(count);
    });
  };


  it('should count total no. of unread threads', function() {
    return Promise.resolve(Thread.remove({}))
            .then(function() {
              return signIn(testData.volunteer);
            }).then(function() {

              var createSimpleThread = function() {
                // send message from volunteer(sender) to captain(receiver)
                return createThread({receivers: [String(captain._id)]});
              };

              return Promise.all([createSimpleThread(), createSimpleThread(), createSimpleThread()])
            }).then(function(responses) {
              var threads = responses.map(function(response) {
                return response.body._id;
              });
              // sign in as message receiver
              // to check the no. of unread threads
              return Promise.all([Promise.resolve(threads), signIn(testData.captain)]);
            }).then(function(res) {
              return Promise.all([res[0], assertUnreadCount(3)]);
            }).then(function(res) {
              var req = agent.get('/api/threads/' + res[0][0] + '/messages')
                  .expect(200);

              return endRequest(req);
            }).then(function() {
              // we loaded messages of a thread
              // now the no. of unread threads reduced from 3 to 2
              return assertUnreadCount(2);
            });
  });

  it('should return all the personal threads', function() {
    return Promise.resolve(Thread.remove({}))
            .then(function() {
              return signIn(testData.volunteer);
            }).then(function() {

              var createSimpleThread = function() {
                // send message from volunteer(sender) to captain(receiver)
                return createThread({receivers: [String(captain._id)]});
              };

              return Promise.all([createSimpleThread(), createSimpleThread(), createSimpleThread()])
            }).then(function() {
              var req = agent.get('/api/threads/')
                  .expect(200);

              return endRequest(req);
            }).then(function(response) {
              // check all the sent threads, should be 3
              response.body.total.should.be.exactly(3);
              // sign in as captain to check all the received threads
              return signIn(testData.captain);
            }).then(function() {
              var req = agent.get('/api/threads/')
                  .expect(200);

              return endRequest(req);
            }).then(function(response) {
              response.body.total.should.be.exactly(3);
              return signIn(testData.captain);
            });
  });
});
