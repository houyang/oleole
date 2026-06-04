'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Ocoach = mongoose.model('Ocoach'),
  Oteam = mongoose.model('Oteam');

/**
 * Globals
 */
var user, oteam;

describe('Oteam Model Unit Tests', function() {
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
        oteam = new Oteam({
          name: 'Oteam test',
          captains: [user],
          headCoach: user,
          createdBy: user
        });
        oteam.coaches = [oteam.headCoach];
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return oteam.save();
    });

    var testRequiredError = function(field) {
      oteam[field] = null;

      return Promise.resolve(oteam.save())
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
    return Oteam.remove()
      .exec()
      .then(function() {
        return User.remove().exec();
      });
  });
});
