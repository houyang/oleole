'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'), 
  Sponsor = mongoose.model('Sponsor');

/**
 * Globals
 */
var user, sponsor;

describe('Sponsor Model Unit Tests', function() {
  beforeEach(function () {
     
     
    var user = new User({
      firstName: 'coach',
      lastName: 'coach',
      displayName: 'coach coach',
      email: 'coach@test.com',
      username: 'coach-test',
      password: 'M3@n.jsI$Aw3$0m3'
    });

    return Promise.resolve(user.save())
      .then(function() {
        sponsor = new Sponsor({
          name: 'Amazon Sports department',
          statement: 'Buy your team uniform here',
          description: 'Amzaon sports department has ....',
          email: 'test@test.com',
          phone: 73232342234,
          contactName:'David Lee',
          url: 'http://www.amazon.com',
          createdBy: user
        });
        sponsor.owners = [user];
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return sponsor.save();
    });

    var testRequiredError = function(field) {
      sponsor[field] = null;

      return Promise.resolve(sponsor.save())
        .catch(function (err) {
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

    it('should be able to show an error when try to save without owners', function () {
      return testRequiredError('owners');
    });
 
  });

  afterEach(function () {
    return Sponsor.remove()
      .exec()
      .then(function() {
        return User.remove().exec();
      });
  });
});
