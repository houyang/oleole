'use strict';

var should = require('should'),
  request = require('supertest'),
  path = require('path'),
  _ = require('lodash'),
  mongoose = require('mongoose'),
  User = mongoose.model('User'), 
  Sponsor = mongoose.model('Sponsor'),
  Oteam = mongoose.model('Oteam'),
  Otournament = mongoose.model('Otournament'),
  Ogame = mongoose.model('Ogame'),
  Promise = require('promise'),
  helper = require(path.resolve('./modules/core/tests/server/helper')),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
  express = require(path.resolve('./config/lib/express')),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, directorUser, directorCredentials, captainUser, captainPlayer, captainCredentials, testCoach, testCoachCredentials, sponsor;

describe('sponsors CRUD tests', function () {
  var signIn = function (credentials) {
    return helper.signIn(agent, credentials);
  };

  before(function () {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app); 
    directorUser = new User(testData.director);  
    directorCredentials = directorUser.toObject(); 
    testCoach = new User(_.extend(testData.user, {username: 'thisiscoach', email: 'thisiscoach@test.com'}));
    testCoachCredentials = testCoach.toObject();
    
    return Promise.resolve(User.remove({}))
      .then(function () {
        return Promise.resolve([directorUser.save(), testCoach.save()]);
      }).then(function () {
        return signIn(directorCredentials);
      }).then(function () {
        var req = agent.post('/api/users/me/roles')
          .send({role: 'manager'})
          .expect(201);

        return helper.endRequest(req);
      }).then(function () {
        return signIn(testCoachCredentials);
      }).then(function () {
        var req = agent.post('/api/users/me/roles')
        .send({role: 'manager'})
        .expect(201);

        return helper.endRequest(req);
      });
  });

  beforeEach(function () {
    sponsor = {
      name: 'Sports Authority test',
      statement: 'Buy your soccer   here',
      description: 'Sports Authority has ....',
      email: 'test@sportsauthrity.com',
      phone: 73232342234,
      contactName:'Peter',
      url: 'http://www.SportsAuthority.com'
    };
    //  sponsor.owners = [directorUser._id];
  });

  it('should create and read a sponsor', function () {

    return signIn(testCoachCredentials)
      .then(function () { 
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201); 
        return helper.endRequest(req);
      }).then(function (res) { 
        res.body.name.should.be.exactly(sponsor.name);
  
        var req = agent.get('/api/sponsors/' + res.body._id)
          .expect(200); 
        return helper.endRequest(req);
      }).then(function (res) { 
        res.body.name.should.be.exactly(sponsor.name);
      });
  });

  it('should update a sponsor', function () {

    return signIn(testCoachCredentials)
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly(sponsor.name);
        var req = agent.put('/api/sponsors/' + res.body._id)
          .send({name: 'sponsor test Update'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly('sponsor test Update');
      });
  });

  it('should delete a sponsor', function () {
    var sponsorId;
    return signIn(testCoachCredentials)
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        sponsorId = res.body._id;
        var req = agent.delete('/api/sponsors/' + sponsorId)
          .expect(204);

        return helper.endRequest(req);
      }).then(function () {
        var req = agent.get('/api/sponsors/' + sponsorId)
          .expect(404);

        return helper.endRequest(req);
      });
  });

  it('should not allow to delete a sponsor sponsoring one or more teams', function() {
    var sponsorId;
    return Promise.all([signIn(testCoachCredentials), Oteam.remove()])
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        sponsorId = res.body._id;
        var oteam = new Oteam({name: 'Oteam test', createdBy: testCoach, sponsors: [sponsorId]});
        return oteam.save();
      }).then(function () {
        var req = agent.delete('/api/sponsors/' + sponsorId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Oteam');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a sponsor sponsoring one or more tournaments', function() {
    var sponsorId;
    return Promise.all([signIn(testCoachCredentials), Oteam.remove()])
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        sponsorId = res.body._id;
        var otournament = new Otournament({title: 'Otournament test', createdBy: testCoach, sponsors: [sponsorId]});
        return otournament.save();
      }).then(function () {
        var req = agent.delete('/api/sponsors/' + sponsorId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Otournament');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should not allow to delete a sponsor sponsoring one or more games', function() {
    var sponsorId;
    return Promise.all([signIn(testCoachCredentials), Oteam.remove()])
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function(res) {
        sponsorId = res.body._id;
        var ogame = new Ogame({title: 'Game Test 1', owner: testCoach._id, createdBy: testCoach._id, sponsors: [sponsorId]});
        return ogame.save();
      }).then(function () {
        var req = agent.delete('/api/sponsors/' + sponsorId)
          .expect(400);

        return helper.endRequest(req);
      }).then(function(res) {
        res.body.errorCode.should.be.exactly(errorCodeManager.getCode('DEPENDENTS_EXIST'));
        res.body.errorMeta.model.should.be.exactly('Ogame');
        res.body.errorMeta.count.should.be.exactly(1);
      });
  });

  it('should find a sponsor by keywords', function () {

    return signIn(testCoachCredentials)
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) { 
        res.body.name.should.be.exactly(sponsor.name);
        var req = agent.get('/api/sponsors')
        .query({keywords: 'test'})
        .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });

  it('should NOT find a sponsor by keywords', function () {

    return signIn(testCoachCredentials)
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly(sponsor.name);
        var req = agent.get('/api/sponsors')
          .query({keywords: 'testNOTFOUND'})
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        // Set assertion
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(0);
      });
  });

  it('should find a sponsor by owner', function () {

    return signIn(testCoachCredentials)
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly(sponsor.name);
        var req = agent.get('/api/users/'+ testCoach._id + '/sponsors')
          .expect(200);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceof(Object);
        res.body.should.have.property('data').with.lengthOf(1);
      });
  });
  
  it('should NOT find a sponsor by owner', function () {

    return signIn(testCoachCredentials)
      .then(function () {
        var req = agent.post('/api/sponsors')
          .send(sponsor)
          .expect(201);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.name.should.be.exactly(sponsor.name);
        var req = agent.get('/api/users/'+ 'NOSUCHCODID' + '/sponsors')
          .expect(404);

        return helper.endRequest(req);
      }).then(function (res) {
        res.body.should.be.instanceof(Object);
      });
  });
  
  afterEach(function () { 
    return Sponsor.remove();
  });
});