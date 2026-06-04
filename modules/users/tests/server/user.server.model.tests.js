'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
	mongoose = require('mongoose'),
	User = mongoose.model('User'),
	clearPwd = 'password',
	newClearPwd = 'new password';
   
/**
 * Globals
 */
var user, user2, user3, user4, user5;

/**
 * Unit tests
 */
describe('User Model Unit Tests:', function() {
  before(function(done) {
    user = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'test@test.com',
      username: 'username',
      password: 'password',
      provider: 'local',
      roles:['user', 'player', 'manager'] 
    });
    user2 = new User({
      firstName: 'Full',
      lastName: 'Name',
      displayName: 'Full Name',
      email: 'test2@test.com',
      username: 'username',
      password: 'password',
      provider: 'local'
    });
    user3 = new User({
      firstName: 'User3@test.com3',
      lastName: 'Name',
      displayName: 'User3 Name',
      email: 'User3@test.com',
      username: 'User3@test.com',
      password: 'password',
      provider: 'local'
    });
    //no email users
    user4 = new User({
      firstName: 'user4',
      lastName: 'Name',
      displayName: 'User4 Name', 
      username: 'User4@te_-st.com',
      password: 'password',
      provider: 'local'
    });
    user5 = new User({
      firstName: 'User5',
      lastName: 'Name',
      displayName: 'User5 Name', 
      username: 'User5',
      password: 'password',
      provider: 'local'
    });

    done();
  });

  describe('Method Save', function() {
    it('should begin with no users', function(done) {
      User.find({username: user.username}, function(err, users) {
        users.should.have.length(0);
        done();
      });
    });

    it('should be able to save', function(done) {  
      user.save(done);

    });

    it('should be able to login without problems', function(done) {  
      should(user.authenticate(clearPwd)).be.exactly(true);
      done();
    });

    it('should be able to save again after changing display name without problems', function(done) {
      user.displayName = 'new displayName';
      user.save(done);
    });

    it('should be able to login without problems after user update: pwd should not changed', function(done) { 
      should(user.authenticate(clearPwd)).be.exactly(true);
      done();
    });

    it('should be able to save the changed pasword', function(done) {
      user.password = newClearPwd;
      user.save(done);
    });

    it('should be able to login after pwd was changed', function(done) { 
      should(user.authenticate(newClearPwd)).be.exactly(true);
      done();
    });


    it('should fail to save an existing user again', function(done) {
      user.save();
      return user2.save(function(err) {
        should.exist(err);
        done();
      });
    });

    it('should be able to show an error when try to save without username', function(done) {
      user.username = '';
      return user.save(function(err) {
        should.exist(err);
        done();
      });
    });

    it('should be able to use email as user name user3', function(done) {
      user3.save(done);
    });

    it('should be able to save without email: user4', function(done) {
      user4.save(done);
    });

    it('should be able to save another without email:user5', function(done) {
      user5.save(done);
    });

    it('should not be able to create a new user with the same username', function(done) {
      var newUser = new User({
        firstName: 'NewUser',
        lastName: 'Name',
        displayName: 'NewUser Name',
        email: 'test12@test.com',
        username: 'username',
        password: '234234234',
        provider: 'local'
      });
      newUser.save(function(err) {
        should.exist(err);
        err.should.have.property('name');
        err.name.should.be.exactly('ValidationError');
        err.errors.should.have.property('username');
        err.errors.username.message.should.be.exactly('user.username.unique');
        done();
      });
    });

    it('should not be able to create a new user with the same email', function(done) {
      var newUser = new User({
        firstName: 'NewUser',
        lastName: 'Name',
        displayName: 'NewUser Name',
        email: 'test@test.com',
        username: 'sdfgsdfgsdfg',
        password: '234234234',
        provider: 'local' 
      });
      newUser.save(function(err) {
        should.exist(err);
        err.should.have.property('name');
        err.name.should.be.exactly('ValidationError');
        err.errors.should.have.property('email');
        err.errors.email.message.should.be.exactly('user.email.unique');
        done();
      });
    });
  });
 
  describe('Method setDefaultRole', function() {
    it('should have initial default role player', function(done) {
      User.find({username: user.username}, function(err, users) {
        user.should.have.property('defaultRole', 'player'); 
        user.should.have.property('roles').with.lengthOf(3);
        done();
      });
    }); 
    it('should have default role player', function(done) { 
      user.setDefaultRole('player');
      user.should.have.property('defaultRole', 'player'); 
      user.should.have.property('roles').with.lengthOf(3);
      done();
    });

    it('should be the new default role manager', function(done) { 
      user.setDefaultRole('manager');
      user.should.have.property('defaultRole', 'manager'); 
      user.should.have.property('roles').with.lengthOf(3);
      done();
    });

    it('should be the back to default player', function(done) { 
      user.setDefaultRole('player');
      user.should.have.property('defaultRole', 'player'); 
      user.should.have.property('roles').with.lengthOf(3);
      done();
    });

  });


  after(function(done) {
    User.remove().exec();
    done();
  });
});
