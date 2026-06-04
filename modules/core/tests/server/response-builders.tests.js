'use strict';

var should = require('should'),
  path = require('path'),
  mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  builders = require(path.resolve('modules/core/server/response-builders/builders')),
  RecursiveBuilder = require(path.resolve('modules/core/server/response-builders/recursive-builder')),
  aggregateBuilder = require(path.resolve('modules/core/server/response-builders/aggregate-builder')),
  ObjectBuilder = require(path.resolve('modules/core/server/response-builders/object-builder')),
  responseObjectBuilder = require(path.resolve('modules/core/server/response-builders/response-object-builder'));

var Account, Volunteer, account, volunteer;

describe('Response Builders Test', function() {
  before('', function() {
    var AccountSchema = new Schema({
      displayName: String,
      username: String,
      password: String
    });

    AccountSchema.methods.toResponseObject = function () {
      var account = this.toObject();
      delete account.password;
      return account;
    };

    Account = mongoose.model('Account', AccountSchema);

    var VolunteerSchema = new Schema({
      account: {
        type: Schema.ObjectId,
        ref: 'Account',
        required: true
      },
      statement: String,
      secret: String
    });

    VolunteerSchema.methods.toResponseObject = function () {
      var volunteer = this.toObject();
      delete volunteer.secret;
      return volunteer;
    };

    Volunteer = mongoose.model('VolunteerSchema', VolunteerSchema);

    builders.set('Account', new RecursiveBuilder(responseObjectBuilder));
    builders.set('Volunteer', new RecursiveBuilder(responseObjectBuilder));

    account = new Account({
      displayName: 'displayName',
      username: 'username',
      password: 'password'
    });
    volunteer = new Volunteer({
      account: account,
      statement: 'statement',
      secret: 'secret'
    });
  });

  describe('Builders Container', function() {

    it('should set and get different builders', function() {
      var builder1 = function() {};
      var builder2 = function() {};
      builders.set('builder1', builder1);
      builders.set('builder2', builder2);
      builders.get('builder1').should.be.exactly(builder1);
      builders.get('builder2').should.be.exactly(builder2);
    });

    it('should return default builder if no builder set', function() {
      builders.get('random_builder').build.should.be.type('function');
    });
  });

  describe('Recursive builder test', function() {
    it('should build response recursively', function() {
      // default build is recursive
      var builder = builders.get('random_builder');
      var response = builder.build(volunteer);
      response.should.have.property('statement');
      response.should.have.property('_id');
      response.should.have.property('account');
      response.account.should.have.property('username');
      response.account.should.have.property('displayName');
      response.account.should.have.property('_id');
      response.should.not.have.property('secret');
      response.account.should.not.have.property('password');
    });
  });

  describe('Aggregate builder test', function() {
    it('should build response according to model', function() {
      var response = aggregateBuilder.build(volunteer);
      response.should.have.property('account');
      response.should.not.have.property('secret');
      response.account.should.not.have.property('password');
    });
  });

  describe('Object builder test', function() {
    it('should build response according to model', function() {
      var builder = new ObjectBuilder({
        transform: function(doc, ret){
          delete ret.description;
        }
      });
      var response = builder.build(volunteer);
      response.should.have.property('account');
      response.should.have.property('secret');
      response.should.not.have.property('description');
    });
  });
});
