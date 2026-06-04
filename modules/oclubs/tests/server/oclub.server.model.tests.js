'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oclub = mongoose.model('Oclub');

/**
 * Globals
 */
var user, oclub;

describe('Oclub Model Unit Tests', function() {
  beforeEach(function () {
    user = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'test@test.com',
      username: 'username',
      password: 'M3@n.jsI$Aw3$0m3'
    });
    var captain = new User({
      firstName: 'Captain',
      lastName: 'Captain',
      displayName: 'Captain Captain',
      email: 'captain@test.com',
      username: 'captain-test',
      password: 'M3@n.jsI$Aw3$0m3'
    });
    var coach = new User({
      firstName: 'coach',
      lastName: 'coach',
      displayName: 'coach coach',
      email: 'coach@test.com',
      username: 'coach-test',
      password: 'M3@n.jsI$Aw3$0m3'
    });

    return Promise.resolve(user.save())
      .then(function() {
        oclub = new Oclub({
          name: 'Oclub test',
          code: 'oclub_test',
          managers: [user],
          createdBy: user
        });
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return oclub.save();
    });

    var testRequiredError = function(field) {
      oclub[field] = null;

      return Promise.resolve(oclub.save())
        .then(function() {
          return Promise.reject(new Error(field +' required validation failed'));
        }, function (err) {
          should.exist(err);
          Object.keys(err.errors).length.should.be.exactly(1);
          err.errors.should.have.property(field);
        });
    };

    it('should be able to show an error when try to save without name', function () {
      return testRequiredError('name');
    });

    it('should be able to show an error when try to save without createdBy', function () {
      return testRequiredError('createdBy');
    });
  });

  afterEach(function () {
    return Promise.all([Oclub.remove({}), User.remove({})]);
  });
});
