'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oteam = mongoose.model('Oteam'),
  Otmember = mongoose.model('Otmember'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, playerUser, player, playerCredentials, player2, player2Credentials, testManager, testManagerCredentials, oteam;

describe('Otmembers CRUD tests', function() {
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
    player2 = new Oplayer({user: new User(_.extend({}, testData.user, {username: 'thisplayer', email: 'thisplayer@test.com'}))});
    player2Credentials = player2.user.toObject();
    testManager = new User(_.extend({}, testData.user,{ username: 'thismanager', email: 'thismanager@test.com'}));
    testManagerCredentials = testManager.toObject();
    oteam = new Oteam({
      name: 'Oteam test',
      captains: [player],
      headCoach: testManager._id,
      createdBy: testManager._id
    });

    return Promise.all([User.remove({}), Oplayer.remove({}), Oteam.remove({})])
      .then(function() {
        return Promise.all([playerUser.save(), player.save(), player2.user.save(), player2.save(), testManager.save(), oteam.save()]);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'player'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(player2Credentials);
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
    return Otmember.remove({});
  });

  it('should return error during invite when user does not exists', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/invite-user')
          .send({user: 'v5423452345'})
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should allow a player to apply to a team', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) { 
        res.body.user._id.should.be.exactly(String(playerUser._id));
        var req = agent.get('/api/otmembers/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should not allow a non-player to apply to a team', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(403);

        return helper.endRequest(req);
      });
  });
  it('should allow a player to leave a team and rejoin again', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + result[0] + '/accept-application')
          .expect(200);

        return Promise.all([result[0], helper.endRequest(req)]);
      }).then(function(result) {
        return Promise.all([result[0], signIn(playerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + result[0] + '/deactivate')
          .expect(200);

        return Promise.all([result[0], helper.endRequest(req)]);
      }).then(function(result) {
        result[1].body.status.should.be.exactly(otmemberCons.STATUS_DEACTIVE);
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return Promise.all([result[0], helper.endRequest(req)]);
      }).then(function(result) {
        result[0].should.be.exactly(result[1].body._id);
        result[1].body.status.should.be.exactly(otmemberCons.STATUS_APPLIED);
      });
  });

  it('should allow a coach to remove player', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.delete('/api/otmembers/' + result[0] )
          .expect(204);

        return helper.endRequest(req);
      });
  });

  it('should allow a player to apply and coach to accept the application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + result[0] + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.status.should.be.exactly(otmemberCons.STATUS_ACTIVE);
        res.body.addedBy._id.should.be.exactly(String(testManager._id));
        var req = agent.get('/api/oteams/' + oteam._id)
            .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.memberCount.should.equal(1);
      });
  });

  it('should not allow non-coach to accept the application', function() {
    var otmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otmemberId = res.body._id;
        var manager = new User(testData.manager);
        return manager.save();
      }).then(function(res) {
        return signIn(testData.manager);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + otmemberId + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should not allow other team-coach to accept the application', function() {
    var otmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otmemberId = res.body._id;
        var coach = new User(testData.coach);
        return coach.save();
      }).then(function(es) {
        return signIn(testData.coach);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + otmemberId + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should not allow player to accept his own application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        var req = agent.post('/api/otmembers/' + res.body._id + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  var verifyOteamsCount = function(count, status) {
    status = status || otmemberCons.STATUS_ACTIVE;
    var req = agent.get('/api/oplayers/me/oteams?status=' + status)
      .expect(200);

    return helper.endRequest(req)
      .then(function(res) {
        res.body.total.should.be.exactly(count);
        return res;
      });
  };

  var verifyPlayersCount = function(count, status, keywords) {
    status = status || otmemberCons.STATUS_ACTIVE;
    keywords = keywords || '';
    var req = agent.get('/api/oteams/' + oteam._id + '/oplayers?status=' + status + '&keywords=' + keywords)
      .expect(200);

    return helper.endRequest(req)
      .then(function(res) {
        res.body.total.should.be.exactly(count);
        return res;
      });
  };

  it('should allow player to view his applied teams and affiliated teams', function() {
    var otmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otmemberId = res.body._id;

        return Promise.all([verifyOteamsCount(1, otmemberCons.STATUS_APPLIED), verifyOteamsCount(0, otmemberCons.STATUS_ACTIVE)]);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/otmembers/' + otmemberId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        return Promise.all([verifyOteamsCount(1, otmemberCons.STATUS_ACTIVE), verifyOteamsCount(0, otmemberCons.STATUS_APPLIED)]);
      });
  });

  it('should allow team manager to view affiliated and applied players', function() {
    var otmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otmemberId = res.body._id;

        return signIn(testManagerCredentials);
      }).then(function() {
        return Promise.all([verifyPlayersCount(1, otmemberCons.STATUS_APPLIED), verifyPlayersCount(0, otmemberCons.STATUS_ACTIVE)]);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/otmembers/' + otmemberId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return Promise.all([
          verifyPlayersCount(1, otmemberCons.STATUS_ACTIVE),
          verifyPlayersCount(0, otmemberCons.STATUS_APPLIED),
          verifyPlayersCount(1, otmemberCons.STATUS_ACTIVE, playerUser.username),
          verifyPlayersCount(0, otmemberCons.STATUS_ACTIVE, player2.user.username)
        ]);
      });
  });
  it('should allow a team player to view all team players', function() {
    var otmemberId;
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otmemberId = res.body._id;

        return signIn(testManagerCredentials);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/otmembers/' + otmemberId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        return verifyPlayersCount(1, otmemberCons.STATUS_ACTIVE);
      });
  });

  it('should not allow a player to apply to a team twice', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should not allow a team player to apply to the same team', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + result[0] + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(playerCredentials);
      }).then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should allow a player to check if already applied or joined to a team', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.get('/api/oteams/' + oteam._id + '/oplayers/me')
          .expect(404);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/oteams/' + oteam._id + '/oplayers/me')
          .expect(200); 

        return helper.endRequest(req);
      });
  });

  it('should allow player to deactivate the membership application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        var req = agent.post('/api/otmembers/' + res.body._id + '/deactivate')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.status.should.be.exactly(otmemberCons.STATUS_DEACTIVE);
      });
  });

  it('should allow manager to reject the membership application', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/oteams/' + oteam._id + '/oplayers/apply')
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Promise.all([res.body._id, signIn(testManagerCredentials)]);
      }).then(function(result) {
        var req = agent.post('/api/otmembers/' + result[0] + '/reject-application')
          .expect(204);

        return helper.endRequest(req);
      });
  });

  after(function() {
    return Promise.all([Otmember.remove({}), Oplayer.remove({}), User.remove({}), Oteam.remove({})]);
  })
 
  
});
