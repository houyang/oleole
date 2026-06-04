'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
    Promise = require('promise'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Thread = mongoose.model('Thread');

var sender, receiver, thread;

describe('Thread Model Unit Tests', function() {
  before(function() {
    sender = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'sender@test.com',
      username: 'sender',
      password: 'password',
      defaultRole: 'user',
      provider:'local'
    });

    receiver = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'receiver@test.com',
      username: 'receiver',
      password: 'password',
      defaultRole: 'user',
      provider:'local'
    });

    thread = new Thread({
      subject: 'Subject',
      createdBy: sender,
      receivers: [receiver]
    });

    return Promise.resolve(User.remove({}))
            .then(function() {
              return Promise.all([sender.save(), receiver.save()]);
            });
  });


  describe('Method save', function () {
    it('should return error when thread creator is not provided', function () {
      thread.createdBy = null;
      return Promise.resolve(thread.save())
                .catch(function(err) {
                  should.exist(err);
                  Object.keys(err.errors).length.should.be.exactly(1);
                  err.errors.should.have.property('createdBy');
                });
    });

    it('should create thread', function (done) {
      thread.createdBy = sender;
      thread.save(function(err) {
        should.not.exist(err);
        done();
      });
    });

    it('should return error when receivers is absent', function (done) {
      thread.category = 'user';
      thread.receivers = [];
      thread.save(function(err) {
        should.exist(err);
        Object.keys(err.errors).length.should.be.exactly(1);
        err.errors.should.have.property('receivers');
        err.errors.receivers.message.should.be.exactly('thread.receivers.required');
        thread.receivers = [receiver];
        done();
      });
    });
  });

  it('should return correct thread viewed status', function(done) {
    thread.save(function(err) {
      should.not.exist(err);
      thread.toResponseObject(receiver).isViewed.should.be.exactly(false);
      thread.viewers = [receiver];
      thread.updateViewers()
                .then(function() {
                  thread.toResponseObject(receiver).isViewed.should.be.exactly(true);
                  return thread.resetViewers();
                }).then(function() {
                  thread.toResponseObject(receiver).isViewed.should.be.exactly(false);
                  done();
                });
    });
  });
});