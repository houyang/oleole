'use strict';

var should = require('should'),
    request = require('supertest'),
    path = require('path'),
    _ = require('lodash'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Promise = require('promise'),
    express = require(path.resolve('./config/lib/express')),
    config = require(path.resolve('./config/config')),
    uuid = require('node-uuid'),
    testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var app, agent, user, captain;

describe('Photo upload tests', function() {
  before(function(done) {
    app = express.initUserApp(mongoose);
    agent = request.agent(app);

    User.remove({}, function(err) {
      if (err) return done(err);

      User.collection.insert(testData.user, function(err, doc) {
        if (err) return done(err);
        user = doc;
        User.collection.insert(testData.captain, function(err, doc) {
          captain = doc;
          done(err);
        });
      });
    });
  });

  var signIn = function(credentials, done) {
    return new Promise(function(resolve, reject) {
      agent.post('/api/auth/signin')
          .send(credentials)
          .expect(200)
                .end(function(err, res) {
                  if (err) {
                    if (done) return done(err);
                    return reject(err)
                  }
                  resolve(res);
                });
    });
  };

  var imgPath = function() {
    var today = new Date();
    return config.imageUpload.rootUrl + '/' +
        req.body.type + '/' +
        today.getFullYear() + '/' +
        (today.getMonth() + 1) + '/' +
        today.getDate();
  };

  var endRequest = function(req, done) {
    return new Promise(function(resolve, reject) {
      req.end(function(err, res) {
        if (err) {
          if (done) return done(err);
          return reject(err)
        }
        resolve(res);
      });
    });
  };

  it('user should be able to upload photo', function(done) {
    signIn(testData.user, done).then(function() {
      var req = agent.post('/api/photos/upload')
          .attach('file', path.resolve('./modules/photos/tests/assets/S8G.jpg'))
          .field('type', 'user')
          .expect(200);


      return endRequest(req, done);
    }).then(function(res) {
      res.body.should.have.property('path');

      var req = agent.get('/api/users/me')
          .expect(200);

      return Promise.all([Promise.resolve(res), endRequest(req, done)]);
    }).then(function(res) {
      res[1].body.image.medium.should.equal(res[0].body.path);
      res[1].body.imagePath.medium.should.equal(res[0].body.path);
      var req = agent.get(res[0].body.path)
          .expect(200);
      return endRequest(req, done);
    }). then(function(res) {
      res.headers['content-type'].should.equal('image/jpeg');
      done();

    }).catch(function(err) {done(err);});
  });

  it('captain should be able to upload vteam photo', function(done) {
    var vteam = {
      name: uuid.v4(),
      category:'vteam_community'
    };

    signIn(testData.captain, done).then(function() {
      var req = agent.post('/api/vteams')
          .send(vteam)
          .expect(200);
      return endRequest(req, done);
    }).then(function (res) {
      vteam._id = res.body._id;
      var req = agent.post('/api/photos/upload')
          .attach('file', path.resolve('./modules/photos/tests/assets/S8G.jpg'))
          .field('type', 'vteam')
          .field('id', vteam._id)
          .expect(200);

      return endRequest(req, done);
    }).then(function(res) {
      res.body.should.have.property('path');

      var req = agent.get('/api/vteams/' + vteam._id)
          .expect(200);

      return Promise.all([Promise.resolve(res), endRequest(req, done)]);
    }). then(function(res) {
      res[1].body.image.medium.should.equal(res[0].body.path);
      res[1].body.imagePath.medium.should.equal(res[0].body.path);
      var req = agent.get(res[0].body.path)
          .expect(200);
      return endRequest(req, done);
    }). then(function(res) {
      res.headers['content-type'].should.equal('image/jpeg');
      done();
    }).catch(function(err) {done(err);});
  });
});
