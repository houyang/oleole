'use strict';

var should = require('should'),
    request = require('supertest'),
    path = require('path'),
    Promise = require('promise'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    _ = require('lodash'),   
    userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
    helper = require(path.resolve('./modules/core/tests/server/helper')),
    express = require(path.resolve('./config/lib/express')),
    testData = require(path.resolve('./data/tests/user-data.json'));
/**
 * Globals
 */
var app, agent, adminApp, adminAgent;

var user = testData.user;
var UserPlayer = testData.player;
var userReferee = testData.referee;
var userCoach = testData.coach;
var userManager = testData.manager;

var operator = testData.operator;
var hackerOperator = testData.hackerOperator;

var admin = testData.admin;
var hackerAdmin = testData.hackerAdmin;  

var credentials = { username: user.username, password: user.password };


 
 
/**
* User routes tests
*/
describe('User CRUD tests', function () {
  before(function (done) {
    this.timeout(10000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);
    adminApp = express.initAdminApp(mongoose);
    adminAgent = request.agent(adminApp);

    done();
  });

  var signIn = function(credentials) {
    return helper.signIn(agent, credentials);
  };

  var adminSignIn = function() {
    return helper.adminAppSignIn(adminAgent, testData.admin);
  };

  var operatorSignIn = function() {
    return helper.adminAppSignIn(adminAgent, testData.operator);
  };

  beforeEach(function() {
    return Promise.all([
            new Promise(function(resolve, reject) {
              User.collection.insert(testData.admin, function(err) {
                if (err) return reject(err);
                resolve();
              });
            }),
            new Promise(function(resolve, reject) {
              User.collection.insert(testData.operator, function(err) {
                if (err) return reject(err);
                resolve();
              });
            })
        ])
  });
 

  it('user should signup successfully', function (done) {

    delete user.roles;
    user.verifyPassword = user.password
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(user)
          .expect(200)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }

                  //get current loggedin user
                  agent.get('/api/users/me')
                      .expect(200)
                        .end(function (usersGetErr, userGetRes) {
                          if (usersGetErr) {
                            return done(usersGetErr);
                          }

                          userGetRes.body.email.should.equal(user.email); 
                          userGetRes.body.should.have.property('_id');
                          userGetRes.body.should.have.property('address'); 
                          userGetRes.body.should.have.property('roles').with.lengthOf(2);  
                          userGetRes.body.roles.should.be.eql([ 'user', 'player' ]);            

                          return done();
                        });
                });
    });

  });

  it('player should signup successfully', function (done) {
        
    //provide the same fields as ui
    // delete UserPlayer.roles;
    UserPlayer.verifyPassword = UserPlayer.password;

    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(UserPlayer)
          .expect(200)
                .end(function (signUpErr, signUpRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
 
                  signUpRes.body.should.have.property('roles').with.lengthOf(2);  
                  signUpRes.body.roles.should.be.eql(['user', 'player']);  
                  var user = signUpRes.body;
                  agent.get('/api/users/'+ user._id + '/oplayer')
                    .expect(200).end(function(err, res) {
                  res.body.user._id.should.be.exactly(String(user._id)); 
                    
                  return done();
                    
                });
                });
    });
    
  });
  
  it('referee should signup successfully', function (done) {
        
    //provide the same fields as ui
    delete userReferee.roles;
    userReferee.verifyPassword = userReferee.password

    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(userReferee)
          .expect(200)
                .end(function (signUpErr, signUpRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
 
                  signUpRes.body.should.have.property('roles').with.lengthOf(2);  
                  signUpRes.body.roles.should.be.eql(['user', 'referee']); 
                  return done();
                });
    });

  });

  it('coach should signup successfully', function (done) {
        
    //provide the same fields as ui
    delete userCoach.roles;
    userCoach.verifyPassword = userCoach.password

    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(userCoach)
          .expect(200)
                .end(function (signUpErr, signUpRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }  
                  signUpRes.body.should.have.property('roles').with.lengthOf(2);      
                  signUpRes.body.roles.should.be.eql(['user', 'coach']);
                  return done();
                });
    });

  });

  it('manager should signup successfully', function (done) {
        
    //provide the same fields as ui
    delete userManager.roles;
    userManager.verifyPassword = userManager.password

    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(userManager)
          .expect(200)
                .end(function (signUpErr, signUpRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
 
                  signUpRes.body.should.have.property('roles').with.lengthOf(2); 
                  signUpRes.body.roles.should.be.eql(['user', 'manager']);
                  return done();
                        
                });
    });

  });


  it('should signin successfully', function (done) {
    var newUser = new User(user);

    newUser.save(function(err) {
      if(err) {
        return done(err);
      }

      agent.post('/api/auth/signin')
          .send(credentials)
          .expect(200)
                .end(function (signinErr, signinRes) {
                  // Handle signin error
                  if (signinErr) {
                    return done(signinErr);
                  }
                  //get current loggedin user
                  agent.get('/api/users/me')
                      .expect(200)
                        .end(function (usersGetErr, userGetRes) {
                          if (usersGetErr) {
                            return done(usersGetErr);
                          }

                          userGetRes.body.username.should.equal(credentials.username);
                          return done();
                        });

                });
    });
  });

  it('should not signup if username length is less than 3', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      user.username = 'ab';

      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });

  });

  it('should not signup if password length is less than or equals to 6', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      user.password = 'abcdef';
      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });

  });

  it('should not signup username length is greater than 25', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      user.username = 'abcdefghijklmnopqrstuvwxyzabcd';
      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });

  });


  it('should not signup if username is of array type', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      user.username = ['a', 'b', 'c'];

      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });

  });

  it('should not signup if password is of array type', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      user.password = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });

  });

  it('should signup if email not provided', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      delete user.email;
      user.username = 'noemailusertest1';  
      agent.post('/api/auth/signup')
          .send(user)
          .expect(200)
                .end(function (signUpErr, signinRes) { 
    
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });
 
  });

  it('should not signup if username not provided', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {

      delete user.username;
      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });

  });

  it('should not signup if password not provided', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      delete user.password;
      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();

                });
    });

  });

  it('should not signup if verification code not provided', function (done) {
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      delete user.verificationCode;
      agent.post('/api/auth/signup')
          .send(user)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();

                });
    });

  });
  //hack admin/opertor test
  it('should not signup if operator', function (done) {
    
    operator.verifyPassword = operator.password
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
 
      agent.post('/api/auth/signup')
          .send(operator)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });
  });
  it('should not signup if admin', function (done) {
    
    admin.verifyPassword = admin.password
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
 
      agent.post('/api/auth/signup')
          .send(admin)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });
  });
  it('should NOT signup if admin', function (done) {
    
    hackerOperator.verifyPassword = hackerOperator.password
    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
 
      agent.post('/api/auth/signup')
          .send(admin)
          .expect(400)
                .end(function (signUpErr, signinRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
                  done();
                });
    });
  });
  
  it('hackerOperator should signup successfully with player only', function (done) {
        
    //provide the same fields as ui
    // delete UserPlayer.roles;
    hackerOperator.verifyPassword = hackerOperator.password

    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(hackerOperator)
          .expect(200)
                .end(function (signUpErr, signUpRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
 
                  signUpRes.body.should.have.property('roles').with.lengthOf(2);  
                  signUpRes.body.roles.should.be.eql(['user', 'player']);  
                  return done();
                    
                });
    });

  });
  it('hackerAdmin should signup successfully with player only', function (done) {
        
    //provide the same fields as ui
    // delete UserPlayer.roles;
    hackerAdmin.verifyPassword = hackerAdmin.password

    agent.get('/api/auth/captcha?test=true').end(function(captchaErr, captcha) {
      agent.post('/api/auth/signup')
          .send(hackerAdmin)
          .expect(200)
                .end(function (signUpErr, signUpRes) {
                  // Handle signin error
                  if (signUpErr) {
                    return done(signUpErr);
                  }
 
                  signUpRes.body.should.have.property('roles').with.lengthOf(2);  
                  signUpRes.body.roles.should.be.eql(['user', 'player']);  
                  return done();
                    
                });
    });

  }); 
  /* disable admin test
  it('should not be able to delete a user if not authenticated', function() {
    // Create new user model instance
    var userObj = new User(testData.player);

    return Promise.resolve(userObj.save())
            .then(function() {
              var req = adminAgent.delete('/api/users/' + userObj._id)
                  .expect(401);
              return helper.endRequest(req);
            });
  });
  
 
  it('should not be able to delete a user if not authorized', function() {
    // Create new user model instance
    var userObj = new User(testData.player);

    return operatorSignIn().then(function() {
      return userObj.save();
    }).then(function() {
      var req = adminAgent.delete('/api/users/' + userObj._id)
          .expect(403);
      return helper.endRequest(req);
    })
  });

  
  it('should  be able to delete a user if admin', function() {
    // Create new user model instance
    var userObj = new User(testData.player);

    return adminSignIn().then(function() {
      return userObj.save();
    }).then(function() {
      var req = adminAgent.delete('/api/users/' + userObj._id)
          .expect(204);
      return helper.endRequest(req);
    })
  });

  it('should be able to deactivate a user if operator/admin', function() {
    // Create new user model instance
    var userObj = new User(testData.player);

    return userObj.save()
            .then(function() {
              return Promise.all([adminSignIn, operatorSignIn].map(function(signIn) {
                return signIn().then(function() {
                  var req = adminAgent.post('/api/users/' + userObj._id + '/deactivate')
                      .expect(201);
                  return helper.endRequest(req);
                });
              }));
            });
  });
  */

  afterEach(function (done) {
    User.remove().exec(done); 
  });
});