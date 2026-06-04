'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  Otournament = mongoose.model('Otournament'),
  path = require('path'),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
var user, otournament;

describe('Otournament Model Unit Tests', function() {
  beforeEach(function () {
    user = new User(testData.user);

    otournament = new Otournament({
      title: 'Otournament test',
      createdBy: user
    });

    return Promise.all([Otournament.remove(), User.remove()])
      .then(function() {
        return user.save();
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return otournament.save();
    });
  });
});
