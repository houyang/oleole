'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  path = require('path'),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
var user, otournament, odivision;

describe('Odivision Model Unit Tests', function() {
  beforeEach(function () {
    user = new User(testData.user);

    otournament = new Otournament({
      title: 'Otournament test',
      createdBy: user
    });

    odivision = new Odivision({
      title: 'Oteam test',
      tournament: otournament,
      groups: ['A', 'B']
    });

    return Promise.all([Odivision.remove(), User.remove()])
      .then(function() {
        return user.save();
      }).then(function() {
        return otournament.save();
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return odivision.save();
    });

    it('should return error when tournament group is invalid', function() {
      return Promise.all([[1], ['a'], ['']].map(function(groups) {
        odivision.groups = groups;
        return Promise.resolve(odivision.save())
          .then(function() {
            // if otournament is saved, the test is failed
            // because otournament should not be saved
            return Promise.reject(new Error('Test Failed!'));
          }, function (err) {
            should.exist(err);
            Object.keys(err.errors).length.should.be.exactly(1);
            err.errors.should.have.property('groups.0');
          });
      }));
    });
  });
});
