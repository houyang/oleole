'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  path = require('path'),
  testData = require(path.resolve('./data/tests/user-data.json')),
  Ofield = mongoose.model('Ofield');

/**
 * Globals
 */
var user, ofield;

describe('Ofield Model Unit Tests', function() {
  beforeEach(function () {
    user = new User(testData.manager);

    return Promise.resolve(User.remove({}))
      .then(function() {
        return user.save();
      })
      .then(function() {
        ofield = new Ofield({
          name: 'Ofield name',
          description: 'Ofield Description',
          createdBy: user,
          owner: user
        });
      }).catch(function(err) {
        console.log(err);
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return ofield.save();
    });

    var testRequiredError = function(field) {
      ofield[field] = null;

      return Promise.resolve(ofield.save())
        .catch(function (err) {
          should.exist(err);
          Object.keys(err.errors).length.should.be.exactly(1);
          err.errors.should.have.property(field);
        });
    };

    it('should be able to show an error when try to save without name', function () {
      return testRequiredError('name');
    });
  });

  afterEach(function () {
    return Promise.resolve([Ofield.remove({}), User.remove({})]);
  });
});
