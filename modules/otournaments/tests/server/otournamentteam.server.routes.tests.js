'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oteam = mongoose.model('Oteam'),
  Otournament = mongoose.model('Otournament'),
  OtournamentTeam = mongoose.model('OtournamentTeam'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  Otmember = mongoose.model('Otmember'),
  Thread = mongoose.model('Thread'),
  Message = mongoose.model('Message'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  express = require(path.resolve('./config/lib/express')),
  otournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
  otournamentTeamController = require(path.resolve('./modules/otournaments/server/controllers/otournamentteam.server.controller')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, director, director2, director2Credentials, testManager, testManagerCredentials, testManager2, testManager2Credentials, otournament, odivision, oteam, oteam2, playerUser, player, playerCredentials;

describe('OtournamentTeam CRUD tests', function() {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function () {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    director = new User(testData.director);
    director2 = new User(_.extend({}, testData.director, {username: 'thisisdirector123456', email: 'thisisdirector123456@test.com'}));
    director2Credentials = director2.toObject();
    testManager = new User(_.extend({}, testData.user, {username: 'thisismanager123456', email: 'thisismanager123456@test.com'}));
    testManagerCredentials = testManager.toObject();
    testManager2 = new User(_.extend({}, testData.user, {username: 'thisismanager123', email: 'thisismanager123@test.com'}));
    testManager2Credentials = testManager2.toObject();
    playerUser = new User(testData.user);
    player = new Oplayer({user: playerUser});
    playerCredentials = playerUser.toObject();
    oteam = new Oteam({
      name: 'Oteam test',
      captains: [player],
      managers: [testManager._id],
      createdBy: testManager._id
    });
    oteam2 = new Oteam({
      name: 'Chelsea',
      captains: [player],
      headCoach: testManager2._id,
      createdBy: testManager2._id,
      managers:[testManager2._id]
    });

    return Promise.all([User.remove({}), Oplayer.remove({}), Oteam.remove({})])
      .then(function() {
        return Promise.all([director.save(), director2.save(), testManager.save(), testManager2.save(), playerUser.save(), player.save(), oteam.save(), oteam2.save()]);
      }).then(function() {
        return signIn(testData.director);
      }).then(function() {
        var req = agent.post('/api/otournaments')
          .send({title: 'otournament test', directors: [director._id]})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        otournament = res.body;
      }).then(function() {
        var req = agent.post('/api/otournaments/' + otournament._id + '/odivisions')
          .send({title: 'odivision test', groups: ['B', 'E']})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        odivision = res.body;
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'manager'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testManager2Credentials);
      }).then(function() {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'manager'})
          .expect(201);

        return helper.endRequest(req);
      });
  });

  beforeEach(function() {
    return OtournamentTeam.remove({});
  });

  it('should allow a team manager to apply to a division', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.team._id.should.be.exactly(String(oteam._id));
        res.body.division._id.should.be.exactly(String(odivision._id));
        res.body.tournament._id.should.be.exactly(String(otournament._id));
        res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_APPLIED);
        var req = agent.get('/api/otournament-participations/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should allow team manager to add player during application', function() {
    return Promise.all([signIn(testManagerCredentials), OtournamentPlayer.remove({})])
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id, players: [String(player._id)]})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.players.should.be.lengthOf(1);
      });
  });

  describe('OtournamentTeam update tests', function() {
    var tournamentParticipationId;

    beforeEach(function() {
      return signIn(testManagerCredentials)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
            .send({oteam: oteam._id})
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          tournamentParticipationId = res.body._id;
        });
    });

    it('should allow team manager to update tournamentteam details', function() {
      var req = agent.put('/api/otournament-participations/' + tournamentParticipationId)
        .send({managers: [testManager._id], phone: '1234560'})
        .expect(200);

      return helper.endRequest(req)
        .then(function(res) {
          res.body.phone.should.be.exactly('1234560');
          res.body.managers.should.be.lengthOf(1);
          res.body.managers[0].should.be.exactly(String(testManager._id));
        });
    });

    it('should allow tournament director to update tournamentteam details', function() {
      return signIn(testData.director)
        .then(function() {
          var req = agent.put('/api/otournament-participations/' + tournamentParticipationId)
            .send({gameCount: 10, goalCount: 15, group: 'E'})
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.gameCount.should.be.exactly(10);
          res.body.goalCount.should.be.exactly(15);
          res.body.group.should.be.exactly('E');
        });
    });

    it('should validate group', function() {
      return signIn(testData.director)
        .then(function() {
          var req = agent.put('/api/otournament-participations/' + tournamentParticipationId)
            .send({group: 'D'})
            .expect(400);

          return helper.endRequest(req);
        });
    });

    it('should implement inputfilter', function() {
      var req = agent.put('/api/otournament-participations/' + tournamentParticipationId)
        .send({group: 'E'})
        .expect(200);

      return helper.endRequest(req)
        .then(function(res) {
          res.body.should.not.have.keys('group');
          return signIn(testData.director);
        }).then(function() {
          var req = agent.put('/api/otournament-participations/' + tournamentParticipationId)
            .send({phone: '1234560'})
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.should.not.have.keys('phone');
        });
    });
  });

  it('should check lastSignupDate while application', function() {
    // change lastSignupDate
    var saveLastSignupDate = function() {
      return Otournament.update({_id: otournament._id}, {signupLastDate: otournament.signupLastDate}).exec();
    };

    otournament.signupLastDate = new Date();
    // yesterday date
    otournament.signupLastDate.setDate(otournament.signupLastDate.getDate() - 1);

    return saveLastSignupDate()
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(400);

        return helper.endRequest(req);
      }).then(function() {
        // today date
        otournament.signupLastDate.setDate(otournament.signupLastDate.getDate() + 1);

        return saveLastSignupDate();
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        // tomorrow date
        otournament.signupLastDate.setDate(otournament.signupLastDate.getDate() + 1);
        return Promise.all([saveLastSignupDate(), OtournamentTeam.remove({})]);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      });
  });

  it('should not allow a non-manager to apply to a division', function() {
    var req = agent.get('/api/auth/signout');

    return helper.endRequest(req)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(401);

        return helper.endRequest(req);
      });
  });

  it('should not allow a non-manager to apply to a division', function() {
    return signIn(playerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should allow a manager to apply and tournament director to accept the application', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        return signIn(testData.director);
      }).then(function() {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_ACTIVE);
      });
  });

  it('should allow tournament director to reject the application', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        return signIn(testData.director);
      }).then(function() {
        var req = agent.delete('/api/otournament-participations/' + tournamentParticipationId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/otournament-participations/' + tournamentParticipationId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should not allow non-director to accept the application', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        return signIn(playerCredentials);
      }).then(function() {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should not allow manager to accept his own application', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-application')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should allow tournament director to invite team', function() {
    return signIn(testData.director)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/invite')
          .send({team: oteam._id})
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should not allow non-director to invite team to a tournament', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/invite')
          .send({team: oteam._id})
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should allow tournament director to invite team and team manager to accept invitation', function() {
    return signIn(testData.director)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/invite')
          .send({team: oteam._id})
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams/' + oteam._id +'/accept-invitation')
          .send({token: otournamentTeamController.createInvitationToken(oteam, odivision)})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.team._id.should.be.exactly(String(oteam._id));
        res.body.division._id.should.be.exactly(String(odivision._id));
        res.body.tournament._id.should.be.exactly(String(otournament._id));
        res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_APPLIED);
        var req = agent.get('/api/otournament-participations/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should return 403 if invitation token is invalid', function() {
    return signIn(testData.director)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/invite')
          .send({team: oteam._id})
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams/' + oteam._id +'/accept-invitation')
          .send({token: 'asdfasdf'})
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should check signup code while accepting invitation', function() {
    var signupCode;
    return signIn(testData.director)
      .then(function() {
        var req = agent.put('/api/otournaments/' + otournament._id)
          .send({signupType: otournamentCons.INVITE_SIGNUP})
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        signupCode = res.body.signupCode;
        var req = agent.post('/api/odivisions/' + odivision._id + '/invite')
          .send({team: oteam._id})
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams/' + oteam._id +'/accept-invitation')
          .send({token: otournamentTeamController.createInvitationToken(oteam, odivision), signupCode: signupCode})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.team._id.should.be.exactly(String(oteam._id));
        res.body.division._id.should.be.exactly(String(odivision._id));
        res.body.tournament._id.should.be.exactly(String(otournament._id));
        res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_APPLIED);
        var req = agent.get('/api/otournament-participations/' + res.body._id)
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testData.director);
      }).then(function() {
        // restore signupType to OPEN_SIGNUP
        var req = agent.put('/api/otournaments/' + otournament._id)
          .send({signupType: otournamentCons.OPEN_SIGNUP})
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should not allow non-team manager to accept tournament invitation', function() {
    return signIn(testData.director)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/invite')
          .send({team: oteam._id})
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams/' + oteam._id +'/accept-invitation')
          .send({token: otournamentTeamController.createInvitationToken(oteam, odivision)})
          .expect(403);

        return helper.endRequest(req);
      });
  });

  var verifyOtournamentsCount = function(count, status) {
    status = status || otmemberCons.STATUS_ACTIVE;
    var req = agent.get('/api/oteams/' + oteam._id + '/otournaments?status=' + status)
      .expect(200);

    return helper.endRequest(req)
      .then(function(res) {
        res.body.total.should.be.exactly(count);
        return res;
      });
  };

  var verifyOteamsCount = function(count, status) {
    status = status || otmemberCons.STATUS_ACTIVE;
    var req = agent.get('/api/odivisions/' + odivision._id + '/oteams?status=' + status)
      .expect(200);

    return helper.endRequest(req)
      .then(function(res) {
        res.body.total.should.be.exactly(count);
        return res;
      });
  };

  it('should allow manager to view his applied tournaments and affiliated tournaments', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;

        return Promise.all([verifyOtournamentsCount(1, tournamentTeamCons.TEAM_STATUS_APPLIED), verifyOtournamentsCount(0, tournamentTeamCons.TEAM_STATUS_ACTIVE)]);
      }).then(function() {
        return signIn(testData.director);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return signIn(testManagerCredentials);
      }).then(function() {
        return Promise.all([verifyOtournamentsCount(1, tournamentTeamCons.TEAM_STATUS_ACTIVE), verifyOtournamentsCount(0, tournamentTeamCons.TEAM_STATUS_APPLIED)]);
      });
  });

  it('should allow director to view applicants teams and approved teams', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;

        return signIn(testData.director);
      }).then(function() {
        return Promise.all([verifyOteamsCount(1, tournamentTeamCons.TEAM_STATUS_APPLIED), verifyOteamsCount(0, tournamentTeamCons.TEAM_STATUS_ACTIVE)]);
      }).then(function() {
        // accept the application
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-application')
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        return Promise.all([verifyOteamsCount(1, tournamentTeamCons.TEAM_STATUS_ACTIVE), verifyOteamsCount(0, tournamentTeamCons.TEAM_STATUS_APPLIED)]);
      });
  });

  it('should not allow team manager to apply to a tournament twice', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(400);

        return helper.endRequest(req);
      });
  });

  it('should allow team manager to check if already applied to division/tournament', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.get('/api/odivisions/' + odivision._id + '/oteams/' + oteam._id)
          .expect(404);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id)
          .expect(404);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/odivisions/' + odivision._id + '/oteams/' + oteam._id)
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id)
          .expect(200);

        return helper.endRequest(req);
      });
  });

  it('should allow team manager to leave the division/tournament', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        var req = agent.delete('/api/otournament-participations/' + tournamentParticipationId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/otournament-participations/' + tournamentParticipationId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should allow team manager to accept insurance', function() {
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.insuranceAcceptance.should.be.exactly(false);
        var req = agent.post('/api/otournament-participations/' + res.body._id + '/accept-insurance')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.insuranceAcceptance.should.be.exactly(true);
      });
  });

  it('should not allow tournament director to accept team insurance', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        return signIn(testData.director);
      }).then(function() {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-insurance')
          .expect(403);

        return helper.endRequest(req);
      });
  });

  it('should remove players from a tournament after tournament application is rejected', function() {
    var tournamentParticipationId;
    return signIn(testManagerCredentials)
      .then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id, players: [String(player._id)]})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId = res.body._id;
        return OtournamentPlayer.find({team: oteam._id, tournament: otournament._id});
      }).then(function(result) {
        result.should.be.lengthOf(1);
        return signIn(testData.director);
      }).then(function() {
        var req = agent.delete('/api/otournament-participations/' + tournamentParticipationId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function() {
        return OtournamentPlayer.find({team: oteam._id, tournament: otournament._id});
      }).then(function(result) {
        result.should.be.lengthOf(0);
      });
  });

  describe('Tournament Player tests', function() {
    var tournamentParticipationId;

    before(function() {
      var otmember = new Otmember({
        user: playerUser,
        team: oteam,
        status: otmemberCons.STATUS_ACTIVE,
        addedBy: testManager
      });
      return otmember.save();
    });

    beforeEach(function() {
      return signIn(testManagerCredentials)
        .then(function() {
          var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
            .send({oteam: oteam._id})
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          tournamentParticipationId = res.body._id;
          return OtournamentPlayer.remove({});
        });
    });

    it('should add player to a tournament and verify if player is added', function() {
      this.timeout(4000);
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function(res) {
          res.body.isGuest.should.be.exactly(false);
          var req = agent.get('/api/otournament-player-participations/' + res.body._id)
            .expect(200);

          return helper.endRequest(req);
        }).then(function() {
          var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.total.should.be.exactly(1);
          var req = agent.get('/api/otournament-participations/' + tournamentParticipationId)
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.playersApprovalStatus.should.be.exactly(false);

          return signIn(testData.director);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.total.should.be.exactly(1);
          res.body.data.forEach(function(tournamentPlayer) {
            tournamentPlayer.should.have.property('user');
          });

          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.user._id.should.be.exactly(String(playerUser._id));
        });
    });

    it('should only allow team manager, tournament director and player to check if player is part of tournament', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.user._id.should.be.exactly(String(playerUser._id));

          var req = agent.get('/api/auth/signout');

          return helper.endRequest(req);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(401);// unauthenticated

          return helper.endRequest(req);
        }).then(function() {
          return signIn(playerCredentials);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(200);// unauthenticated

          return helper.endRequest(req);
        }).then(function() {
          return signIn(testManagerCredentials);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(200);// unauthenticated

          return helper.endRequest(req);
        }).then(function() {
          return signIn(testManager2Credentials);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(403);// unauthenticated

          return helper.endRequest(req);
        }).then(function() {
          return signIn(testData.director);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(200);// unauthenticated

          return helper.endRequest(req);
        }).then(function() {
          return signIn(director2Credentials);
        }).then(function() {
          var req = agent.get('/api/otournaments/' + otournament._id + '/oteams/' + oteam._id + '/players/' + playerUser._id)
            .expect(403);// unauthenticated

          return helper.endRequest(req);
        });
    });

    it('should only allow tournament director and team manager to access team players/captains', function() {
      this.timeout(5000);
      return Promise.all(['oplayers', 'captains'].map(function(path) {
        var req = agent.get('/api/auth/signout');

        return helper.endRequest(req)
          .then(function() {
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/' + path)
              .expect(401);// unauthenticated

            return helper.endRequest(req);
          })
          .then(function() {
            return signIn(playerCredentials);
          }).then(function() {
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/' + path)
              .expect(403);// forbidden

            return helper.endRequest(req);
          }).then(function() {
            return signIn(testManagerCredentials);
          }).then(function() {
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/' + path)
              .expect(200);

            return helper.endRequest(req);
          }).then(function() {
            return signIn(testManager2Credentials);
          }).then(function() {
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/' + path)
              .expect(403);// forbidden

            return helper.endRequest(req);
          }).then(function() {
            return signIn(testData.director);
          }).then(function() {
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/' + path)
              .expect(200);

            return helper.endRequest(req);
          }).then(function() {
            return signIn(director2Credentials);
          }).then(function() {
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/' + path)
              .expect(403);// forbidden

            return helper.endRequest(req);
          });
      }));
    });

    it('should send a player tournament liability email while adding the player for PLAYER_RELEASE', function() {
      return Promise.all([
        Thread.remove(),
        Message.remove(),
        Otournament.update({_id: otournament._id}, {liabilityRelease: otournamentCons.PLAYER_RELEASE})
      ]).then(function(res) {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
          .send({oplayer: player._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Thread.find().count();
      }).then(function(count) {
        count.should.be.exactly(1);
        return Otournament.update({_id: otournament._id}, {liabilityRelease: otournamentCons.OFFLINE_RELEASE});
      });
    });

    it('should not send a player email while adding the player for non-PLAYER_RELEASE and non insurance required', function() {
      return Promise.all([
        Thread.remove(),
        Message.remove(),
        Otournament.update({_id: otournament._id}, {insurancePolicy: otournamentCons.INSURANCE_NOTFORCED})
      ]).then(function(res) {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
          .send({oplayer: player._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        return Thread.find().count();
      }).then(function(count) {
        count.should.be.exactly(0);
      });
    });

    // change roastSealDate
    var saveRoastSealDateDate = function() {
      return Otournament.update({_id: otournament._id}, {roastSealDate: otournament.roastSealDate}).exec();
    };

    it('should check roastSealDate while adding players', function() {
      otournament.roastSealDate = new Date();
      // yesterday date
      otournament.roastSealDate.setDate(otournament.roastSealDate.getDate() - 1);

      return saveRoastSealDateDate()
        .then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .send({oplayer: player._id})
            .expect(400);

          return helper.endRequest(req);
        }).then(function() {
          // today date
          otournament.roastSealDate.setDate(otournament.roastSealDate.getDate() + 1);

          return saveRoastSealDateDate();
        }).then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .send({oplayer: player._id})
            .expect(201);

          return helper.endRequest(req);
        });
    });

    it('should add all players at once', function() {
      otournament.roastSealDate = new Date();
      // yesterday date
      otournament.roastSealDate.setDate(otournament.roastSealDate.getDate() - 1);

      return saveRoastSealDateDate()
        .then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/add-all-players')
            .expect(400);

          return helper.endRequest(req);
        })
        .then(function() {
          // today date
          otournament.roastSealDate.setDate(otournament.roastSealDate.getDate() + 1);

          return saveRoastSealDateDate();
        }).then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/add-all-players')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.count.should.be.exactly(1);
          return OtournamentPlayer.find({tournament: otournament._id});
        }).then(function(otournamentPlayer) {
          should.exist(otournamentPlayer);
        });
    });

    it('should check if players are added while adding all players at once', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function(res) {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/add-all-players')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.count.should.be.exactly(0);
        });
    });

    it('should validate player id while adding player to a tournament', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: 'INVALID_PLAYER_ID'})
          .expect(400);

      return helper.endRequest(req);
    });

    it('should check if player exists while adding player to a tournament', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: mongoose.Types.ObjectId()})
        .expect(400);

      return helper.endRequest(req);
    });

    it('should allow guest player in tournament', function() {
      var playerUser2 = new User(_.extend({}, testData.user, {username: 'thisisplayer123456', email: 'thisisplayer123456@test.com'}));
      var player2 = new Oplayer({user: playerUser2});

      return Promise.all([playerUser2.save(), player2.save()])
        .then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .send({oplayer: player2._id})
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.isGuest.should.be.exactly(true);
        });
    });

    it('should check if player is already part of the tournament before adding player to the tournament', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .send({oplayer: player._id})
            .expect(400);

          return helper.endRequest(req);
        });
    });

    it('should remove player from a tournament', function() {
      var playerParticipationId;
      otournament.roastSealDate = new Date();

      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function(res) {
          playerParticipationId = res.body._id;

          // yesterday date
          otournament.roastSealDate.setDate(otournament.roastSealDate.getDate() - 1);

          return saveRoastSealDateDate();
        }).then(function() {
          var req = agent.delete('/api/otournament-player-participations/' + playerParticipationId)
            .expect(400);

          return helper.endRequest(req);
        }).then(function() {
          // today date
          otournament.roastSealDate.setDate(otournament.roastSealDate.getDate() + 1);

          return saveRoastSealDateDate();
        }).then(function(res) {
          var req = agent.delete('/api/otournament-player-participations/' + playerParticipationId)
            .expect(204);

          return helper.endRequest(req);
        }).then(function() {
          var req = agent.get('/api/otournament-player-participations/' + playerParticipationId)
            .expect(404);

          return helper.endRequest(req);
        });
    });

    it('should allow player to accept liability release', function() {
      var playerParticipationId;
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function(res) {
          playerParticipationId = res.body._id;
          res.body.liabilityAcceptance.should.be.exactly(false);

          return signIn(playerCredentials);
        }).then(function(res) {
          var req = agent.post('/api/otournament-player-participations/' + playerParticipationId + '/accept-liability')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.liabilityAcceptance.should.be.exactly(true);
        });
    });

    it('should not allow team manager to accept player liability release', function() {
      var playerParticipationId;
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function(res) {
          playerParticipationId = res.body._id;
          res.body.liabilityAcceptance.should.be.exactly(false);

          var req = agent.post('/api/otournament-player-participations/' + playerParticipationId + '/accept-liability')
            .expect(403);

          return helper.endRequest(req);
        });
    });

    it('should remove player from a tournament with 2nd api', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      var playerParticipationId;
      return helper.endRequest(req)
        .then(function(res) {
          playerParticipationId = res.body._id;
          var req = agent.delete('/api/otournament-participations/' + tournamentParticipationId + '/oplayers/' + player._id)
            .expect(204);

          return helper.endRequest(req);
        }).then(function() {
          var req = agent.get('/api/otournament-player-participations/' + playerParticipationId)
            .expect(404);

          return helper.endRequest(req);
        });
    });

    it('should allow tournament director to approve players', function() {
      var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
        .send({oplayer: player._id})
        .expect(201);

      return helper.endRequest(req)
        .then(function() {
          return signIn(testData.director);
        }).then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/approve-players')
            .expect(200);

          return helper.endRequest(req);
        }).then(function(res) {
          res.body.playersApprovalStatus.should.be.exactly(true);
        });
    });

    it('should not allow team manager to add players after tournament director has already approved players', function() {

      return signIn(testData.director)
        .then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/approve-players')
            .expect(200);

          return helper.endRequest(req);
        }).then(function() {
          return signIn(testManagerCredentials);
        }).then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .send({oplayer: player._id})
            .expect(400);

          return helper.endRequest(req);
        });
    });

    it('should not allow team manager to remove player after tournament director has already approved players', function() {
      var playerParticipationId;

      return signIn(testManagerCredentials)
        .then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
            .send({oplayer: player._id})
            .expect(201);

          return helper.endRequest(req);
        }).then(function(res) {
          playerParticipationId = res.body._id;
          return signIn(testData.director);
        }).then(function() {
          var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/approve-players')
            .expect(200);

          return helper.endRequest(req);
        }).then(function() {
          return signIn(testManagerCredentials);
        }).then(function() {
          var req = agent.delete('/api/otournament-player-participations/' + playerParticipationId)
            .expect(400);

          return helper.endRequest(req);
        }).then(function() {
          var req = agent.delete('/api/otournament-participations/' + tournamentParticipationId + '/oplayers/' + player._id)
            .expect(400);

          return helper.endRequest(req);
        });
    });

    describe('Team captain Tests', function() {
      beforeEach(function() {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/oplayers')
          .send({oplayer: player._id})
          .expect(201);

        return helper.endRequest(req);
      });

      it('should add captain to a team and check if the captain is added', function() {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/captains')
          .send({captain: player._id})
          .expect(200);

        return helper.endRequest(req)
          .then(function(res) {
            res.body.captains.should.be.lengthOf(1);
            var req = agent.get('/api/otournament-participations/' + tournamentParticipationId + '/captains')
              .expect(200);

            return helper.endRequest(req);
          }).then(function(res) {
            res.body.total.should.be.exactly(1);
          });
      });

      it('should remove captain from a team', function() {
        var req = agent.post('/api/otournament-participations/' + tournamentParticipationId + '/captains')
          .send({captain: player._id})
          .expect(200);

        return helper.endRequest(req)
          .then(function() {
            var req = agent.delete('/api/otournament-participations/' + tournamentParticipationId + '/captains/' + player._id)
              .expect(200);

            return helper.endRequest(req);
          }).then(function(res) {
            res.body.captains.should.be.lengthOf(0);
          });
      });
    });
  });

  it('should be able to view all the groups and its teams', function() {
    var tournamentParticipationId1;
    var tournamentParticipationId2;

    this.timeout(4000);

    return signIn(testData.director)
      .then(function() {
        var req = agent.get('/api/odivisions/' + odivision._id + '/groups')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.B.should.be.lengthOf(0);
        res.body.E.should.be.lengthOf(0);
        return signIn(testManagerCredentials);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId1 = res.body._id;
        return signIn(testManager2Credentials);
      }).then(function() {
        var req = agent.post('/api/odivisions/' + odivision._id + '/oteams')
          .send({oteam: oteam2._id})
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        tournamentParticipationId2 = res.body._id;
        return signIn(testData.director);
      }).then(function() {
        var req = agent.put('/api/otournament-participations/' + tournamentParticipationId1)
          .send({group: 'B'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/odivisions/' + odivision._id + '/groups')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.B.should.be.lengthOf(1);
        res.body.E.should.be.lengthOf(0);
        var req = agent.get('/api/odivisions/' + odivision._id + '/groups/B/teams')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.data.should.be.lengthOf(1);
        var req = agent.get('/api/odivisions/' + odivision._id + '/groups/E/teams')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.data.should.be.lengthOf(0);
        var req = agent.put('/api/otournament-participations/' + tournamentParticipationId2)
          .send({group: 'E'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function() {
        var req = agent.get('/api/odivisions/' + odivision._id + '/groups')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.B.should.be.lengthOf(1);
        res.body.E.should.be.lengthOf(1);

        var req = agent.get('/api/odivisions/' + odivision._id + '/groups/E/teams')
          .expect(200);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.data.should.be.lengthOf(1);
      });
  });
});
