'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer');

/**
 * Globals
 */
var user, oplayer;

/**
 * Unit tests
 */
describe('Oplayer Model Unit Tests:', function () {
  beforeEach(function () {
    user = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'test@test.com',
      username: 'username',
      password: 'M3@n.jsI$Aw3$0m3'
    });

    return Promise.resolve(user.save())
      .then(function() {
        oplayer = new Oplayer({
          user: user
        });
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return oplayer.save();
    });

    it('should be able to show an error when try to save without title', function (done) {
      oplayer.user = null;

      return oplayer.save(function (err) {
        should.exist(err);
        Object.keys(err.errors).length.should.be.exactly(1);
        err.errors.should.have.property('user');
        done();
      });
    });
  });

  afterEach(function () {
    return Oplayer.remove()
      .exec()
      .then(function() {
        return User.remove().exec();
      });
  });
});