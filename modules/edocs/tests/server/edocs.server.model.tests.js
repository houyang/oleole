'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Edoc = mongoose.model('Edoc');


var admin, edoc;

describe('Edoc Model Unit Tests:', function() {
  beforeEach(function(done) {
    admin = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'admin@test.com',
      username: 'username',
      password: 'password',
      defaultRole: 'admin',
      provider:'local'
    });

    edoc = new Edoc({
      title:'title',
      summary:'summary',
      serviceType:'S00',
      tags: ['help'],
      author: 'Mr. Author',
      addedBy: admin,
      modifiedBy: admin
    });

    admin.save(function() {
      done();
    });
  });
    
  describe('Method save', function () {
    it('it should return error when content is empty for internal edocs', function (done) {
      edoc.sourceType = 'internal';
      edoc.content = '';
      return edoc.save(function(err) {
        should.exist(err);
        done();
      });
    });

    it('it should not return error when content is present for internal edocs', function (done) {
      edoc.sourceType = 'internal';
      edoc.title = 'doc title required';
      edoc.content = 'content abcdef';
      return edoc.save(function(err) {
        console.log(err);
        should.not.exist(err);
        done();
      });
    });

    it('it should return error when contentPath is empty for external edocs', function (done) {
      edoc.sourceType = 'external';
      edoc.title = 'doc title required';
      edoc.contentPath = '';
      return edoc.save(function(err) {
        should.exist(err);
        done();
      });
    });

    it('it should not return error when contentPath is present for external edocs', function (done) {
      edoc.sourceType = 'external';
      edoc.title = 'doc title required';
      edoc.contentPath = '/contentPath';
      return edoc.save(function(err) {
        should.not.exist(err);
        done();
      });
    });

    it('it should return error when publisherType is empty for doc ', function (done) {
      edoc.category = 'doc';
      edoc.title = 'doc title required';
      edoc.publisherType = undefined;
      return edoc.save(function(err) {
        should.exist(err);
        done();
      });
    });

    it('it should not return error when publisherType is present for doc category', function (done) {
      edoc.category = 'doc';
      edoc.title = 'doc title required';
      edoc.publisherType = 'team';
      edoc.content = 'content abcdef';
      return edoc.save(function(err) {
        console.log(err);
        should.not.exist(err);
        done();
      });
    });
  });
});