'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oclub = mongoose.model('Oclub'),
  Ocmember = mongoose.model('Ocmember'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json')),
  ocmemberCons = require(path.resolve('./modules/ocmembers/server/models/ocmember.server.constants'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, playerUser, player, playerCredentials, testManager, testManagerCredentials, oclub;

describe('Ocmembers CRUD tests', function() {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function() {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    playerUser = new User(testData.user);
    player = new Oplayer({user: playerUser});
    playerCredentials = playerUser.toObject();
    testManager = new User(_.extend(testData.user, {username: 'thisManager', email: 'thisManager@test.com'}));
    testManagerCredentials = testManager.toObject();
    oclub = new Oclub({
      name: 'Oclub test',
      code: 'oclub_test',
      managers: [testManager],
      createdBy: testManager._id
    });

    return Promise.all([User.remove({}), Oplayer.remove({}), Oclub.remove({})])
      .then(function() {
        return Promise.all([playerUser.save(), player.save(), testManager.save(), oclub.save()]);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'player'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'manager'})
          .expect(201);

        return helper.endRequest(req);
      });
  });

  beforeEach(function() {
    return Ocmember.remove({});
  });

  it('should return error during invite when user does not exists', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/invite-user')
          .send({user: 'v5423452345'})
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should allow a player to apply to a oclub', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) { 
        res.body.user._id.should.be.exactly(String(playerUser._id));
        var req = agent.get('/api/ocmembers/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should not allow a non-player to apply to a oclub', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(403);

        return helper.endRequest(req);
      });
  });
  it('should allow a player to leave a oclub and rejoin again', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + result[0] + '/accept-application')
          .expect(200);

        return Promise.all([result[0], helper.endRequest(req)]);
      }).then(function(result) {
        return Promise.all([result[0], signIn(playerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + result[0] + '/deactivate')
          .expect(200);

        return Promise.all([result[0], helper.endRequest(req)]);
      }).then(function(result) {
        result[1].body.status.should.be.exactly(ocmemberCons.STATUS_DEACTIVE);
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return Promise.all([result[0], helper.endRequest(req)]);
      }).then(function(result) {
        result[0].should.be.exactly(result[1].body._id);
        result[1].body.status.should.be.exactly(ocmemberCons.STATUS_APPLIED);
      });
  });

  it('should allow a coach to remove player', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.delete('/api/ocmembers/' + result[0] )
          .expect(204);

        return helper.endRequest(req);
      });
  });

  it('should allow a player to apply and coach to accept the application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + result[0] + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.status.should.be.exactly(ocmemberCons.STATUS_ACTIVE);
        res.body.addedBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/oclubs/' + oclub._id)
            .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.playerCount.should.equal(1);
      });
  });

  it('should not allow non-coach to accept the application', function() {
    var ocmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        ocmemberId = res.body._id;
        var manager = new User(testData.manager);
        return manager.save();
      }).then(function(res) {
        return signIn(testData.manager);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + ocmemberId + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should not allow other oclub-coach to accept the application', function() {
    var ocmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        ocmemberId = res.body._id;
        var coach = new User(testData.coach);
        return coach.save();
      }).then(function(es) {
        return signIn(testData.coach);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + ocmemberId + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should now allow player to accept his own application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        var req = agent.post('/api/ocmembers/' + res.body._id + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  var verifyOclubsCount = function(count, status) {
    status = status || ocmemberCons.STATUS_ACTIVE;
    var req = agent.get('/api/oplayers/me/oclubs?status=' + status)
      .expect(200);

    return helper.endRequest(req)
      .then(function(res) {
        res.body.total.should.be.exactly(count);
        return res;
      });
  };

  var verifyPlayersCount = function(count, status) {
    status = status || ocmemberCons.STATUS_ACTIVE;
    var req = agent.get('/api/oclubs/' + oclub._id + '/oplayers?status=' + status)
      .expect(200);

    return helper.endRequest(req)
      .then(function(res) {
        res.body.total.should.be.exactly(count);
        return res;
      });
  };

  it('should allow player to view his applied oclubs and affiliated oclubs', function() {
    var ocmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        ocmemberId = res.body._id;

        return Promise.all([verifyOclubsCount(1, ocmemberCons.STATUS_APPLIED), verifyOclubsCount(0, ocmemberCons.STATUS_ACTIVE)]);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/ocmembers/' + ocmemberId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        return Promise.all([verifyOclubsCount(1, ocmemberCons.STATUS_ACTIVE), verifyOclubsCount(0, ocmemberCons.STATUS_APPLIED)]);
      });
  });

  it('should allow coach to view affiliated and applied players', function() {
    var ocmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        ocmemberId = res.body._id;

        return signIn(testManagerCredentials);
      }).then(function() {
        return Promise.all([verifyPlayersCount(1, ocmemberCons.STATUS_APPLIED), verifyPlayersCount(0, ocmemberCons.STATUS_ACTIVE)]);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/ocmembers/' + ocmemberId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return Promise.all([verifyPlayersCount(1, ocmemberCons.STATUS_ACTIVE), verifyPlayersCount(0, ocmemberCons.STATUS_APPLIED)]);
      });
  });
  it('should allow a oclub player to view all oclub players', function() {
    var ocmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        ocmemberId = res.body._id;

        return signIn(testManagerCredentials);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/ocmembers/' + ocmemberId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        return verifyPlayersCount(1, ocmemberCons.STATUS_ACTIVE);
      });
  });

  it('should not allow a player to apply to a oclub twice', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should not allow a oclub player to apply to the same oclub', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + result[0] + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should allow a player to check if already applied or joined to a oclub', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.get('/api/oclubs/' + oclub._id + '/oplayers/me')
          .expect(404);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/oclubs/' + oclub._id + '/oplayers/me')
          .expect(200); 

        return helper.endRequest(req);
      });
  });

  it('should allow player to deactivate the membership application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        var req = agent.post('/api/ocmembers/' + res.body._id + '/deactivate')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.status.should.be.exactly(ocmemberCons.STATUS_DEACTIVE);
      });
  });

  it('should allow manager to reject the membership application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oclubs/' + oclub._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/ocmembers/' + result[0] + '/reject-application')
          .expect(204);

        return helper.endRequest(req);
      });
  });
 
  
});
