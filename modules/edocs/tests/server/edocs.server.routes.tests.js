'use strict';

var should = require('should'),
    request = require('supertest'),
    path = require('path'),
    _ = require('lodash'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Edoc = mongoose.model('Edoc'),
    Promise = require('promise'),
    express = require(path.resolve('./config/lib/express')),
    testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
process.env.NODE_ENV = 'test';
var userApp, adminApp, userAgent, adminAgent , admin, operator;

describe('Edocs CRUD tests', function() {

  var defaultEdoc = {
    title:'title',
    summary:'summary',
    tags: ['help'],
    author: 'Mr. Author',
    sourceType: 'internal',
    content: 'abcd',
    contentType: 'doc',
    serviceType: 'S06'
  };

  before(function(done) {
    userApp = express.initUserApp(mongoose);
    adminApp = express.initAdminApp(mongoose);
    userAgent = request.agent(userApp);
    adminAgent = request.agent(adminApp);

    User.remove({}, function(err) {
      if (err) return done(err);

      User.collection.insert(testData.admin, function(err, doc) {
        if (err) return done(err);
        admin = doc;
        User.collection.insert(testData.operator, function(err, doc) {
          operator = doc;
          done(err);
        });
      });
    });
  });

  var signIn = function(url, agent, credentials, done) {
    return new Promise(function(resolve, reject) {
      agent.post(url)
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

  var adminSignIn = function(done) {
    return signIn('/api/auth/admin-signin', adminAgent, testData.admin, done);
  };

  var operatorSignIn = function(done) {
    return signIn('/api/auth/admin-signin', adminAgent, testData.operator, done);
  };

  var createEdoc = function(doc, done) {
    return new Promise(function(resolve, reject) {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, doc))
          .expect(201)
                .end(function(err, res) {
                  if (err) {
                    if (done) return done(err);
                    return reject(err)
                  }
                  resolve(res);
                });
    });
  };

  it('admin should be able to create published edoc', function(done) {
    adminSignIn(done).then(function() {
      // Save a new Vteam
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'published'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  //edoc = res.body.data;
                  done();
                });
    });
  });

  it('operator shouldn`t be able to create published edoc', function(done) {
    operatorSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'published'}))
          .expect(403)
                .end(function(err, res) {
                  if (err) return done(err);
                  done();
                });
    });
  });

  it('operator should be able to create draft edoc', function(done) {
    operatorSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'draft'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  done();
                });
    });
  });

  it('admin should be able to publish draft edoc', function(done) {
    adminSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'draft'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  var edoc = res.body;
                  adminAgent.put('/api/edocs/' + edoc._id)
                      .send({status: 'published'})
                      .expect(200)
                        .end(function(err, res) {
                          if (err) return done(err);

                          done();
                        });
                });
    });
  });

  it('operator shouldn`t be able to publish draft edoc', function(done) {
    operatorSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'draft'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  var edoc = res.body;
                  adminAgent.put('/api/edocs/' + edoc._id)
                      .send({status: 'published'})
                      .expect(403)
                        .end(function(err, res) {
                          if (err) return done(err);

                          done();
                        });
                });
    });
  });

  it('operator shouldn`t be able to delete published edoc', function(done) {
    adminSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'published'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  var edoc = res.body;
                  operatorSignIn(done).then(function(){
                    adminAgent.delete('/api/edocs/' + edoc._id)
                        .expect(403)
                            .end(function(err, res) {
                              if (err) return done(err);

                              done();
                            });
                  });
                });
    });
  });

  it('operator should be able to delete non-published edoc', function(done) {
    operatorSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'draft'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  var edoc = res.body;
                  adminAgent.delete('/api/edocs/' + edoc._id)
                      .expect(204)
                        .end(function(err, res) {
                          if (err) return done(err);

                          done();
                        });
                });
    });
  });

  it('admin should be able to delete published edoc', function(done) {
    adminSignIn(done).then(function() {
      adminAgent.post('/api/edocs')
          .send(_.extend(defaultEdoc, {status: 'published'}))
          .expect(201)
                .end(function(err, res) {
                  if (err) return done(err);
                  var edoc = res.body;
                  adminAgent.delete('/api/edocs/' + edoc._id)
                      .expect(204)
                        .end(function(err, res) {
                          if (err) return done(err);

                          done();
                        });
                });
    });
  });

  var createMultipleDocs = function(done) {
    return new Promise(function(resolve) {
      // first remove all the edocs
      Edoc.remove({}, function(err) {
        if (err) return done(err);
        // now create 3 docs
        resolve(Promise.all([
            createEdoc({title: 'Title 1', status: 'published', category: 'news'}, done),
            createEdoc({title: 'Title 2', sourceType: 'external', contentPath: '/title-2', status: 'published', category: 'news'}, done),
            createEdoc({title: 'Title 3', status: 'draft', sourceType: 'external', contentPath: '/title-2', category: 'doc', serviceType: 'S10'}, done)
        ]));
      });
    });
  };

  var testSearch = function(done, query, length) {
    query = query || '';
    length = length || 3;

    return new Promise(function(resolve) {
      adminAgent.get('/api/edocs?' + query)
          .expect(200)
                .end(function(err, res) {
                  if (err) return done(err);
                  res.body.data.should.have.length(length);
                  res.body.total.should.be.equal(length);
                  resolve(res);
                });
    });
  };

  it('should be able to retrieve all the edocs', function(done) {
    adminSignIn(done).then(function() {
      return createMultipleDocs(done);
    }).then(function(res) {
      testSearch(done).then(function() {
        done();
      });
    });
  });

  it('should be able to filter edocs by category', function(done) {
    adminSignIn(done).then(function() {
      return createMultipleDocs(done);
    }).then(function() {
      testSearch(done, 'category=news', 2).then(function() {
        testSearch(done, 'category=doc', 1).then(function() {
          done();
        });
      });
    });
  });

  it('frontend users should be able to view only published edocs', function(done) {
    adminSignIn(done).then(function() {
      return createMultipleDocs(done);
    }).then(function() {
      // now signout
      adminAgent.get('/api/auth/signout')
                .end(function(err) {
                  if (err) return done(err);
                  testSearch(done, '', 2).then(function() {
                    done();
                  });
                });
    });
  });

  it('should be able to filter edocs by keywords', function(done) {
    adminSignIn(done).then(function() {
      return createMultipleDocs(done);
    }).then(function() {
      testSearch(done, 'keywords=1', 1).then(function() {
        done();
      });
    });
  });
});
