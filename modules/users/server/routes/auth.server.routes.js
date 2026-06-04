'use strict';

/**
 * Module dependencies.
 */
var passport = require('passport'),
    Captcha = require('../service/captcha'),
    cap = new Captcha();
//RandNum = cap.getRandomNum();

module.exports = function(app) {
  // User Routes
  var users = require('../controllers/users.server.controller');

  // Setting up the users password api
  app.route('/api/auth/forgot').post(cap.check, users.forgot);

  app.route('/api/auth/recoverusername').post(cap.check,users.recoverUsername);
  app.route('/api/auth/reset/:token').get(users.validateResetToken);
  app.route('/api/auth/reset/:token').post(users.reset);

  // Email verification routes
  app.route('/api/auth/verify-email/:token').post(users.validateVerificationToken);

  /*Captcha middleware*/
  app.use('/api/auth/captcha',cap.generate());
  // Setting up the users authentication api
  app.route('/api/auth/signup').post(cap.check,users.signup);
  //App.route('/api/auth/captcha').get(cap.generate(randNum));
  app.route('/api/auth/signin').post(users.signin);
  app.route('/api/auth/signout').get(users.signout);

  app.route('/api/auth/initsignin').get(users.initSignin);
  app.route('/api/auth/initsignup').get(users.initSignup);

  app.route('/api/auth/initadminsignin').get(users.initAdminSignin);

  // Setting the facebook oauth routes
  app.route('/api/auth/facebook').get(passport.authenticate('facebook', {
    scope: ['email']
  }));
  app.route('/api/auth/facebook/callback').get(users.oauthCallback('facebook'));

  // Setting the twitter oauth routes
  app.route('/api/auth/twitter').get(passport.authenticate('twitter'));
  app.route('/api/auth/twitter/callback').get(users.oauthCallback('twitter'));

  // Setting the google oauth routes
  app.route('/api/auth/google').get(passport.authenticate('google', {
    scope: [
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email'
    ]
  }));
  app.route('/api/auth/google/callback').get(users.oauthCallback('google'));

  // Setting the linkedin oauth routes
  app.route('/api/auth/linkedin').get(passport.authenticate('linkedin', {
    scope: [
    'r_basicprofile',
    'r_emailaddress'
    ]
  }));
  app.route('/api/auth/linkedin/callback').get(users.oauthCallback('linkedin'));

  // Setting the github oauth routes
  app.route('/api/auth/github').get(passport.authenticate('github'));
  app.route('/api/auth/github/callback').get(users.oauthCallback('github'));

  app.route('/api/auth/qq').get(passport.authenticate('qq'));

  app.route('/api/auth/qq/signin').get(users.signinQQ);
  app.route('/api/auth/qq/callback').get(users.oauthCallback('qq'));

  app.route('/api/auth/wechat/signin').get(users.signinWechat);
  app.route('/api/auth/wechat/callback').get(users.oauthCallback('wechat'));
  app.route('/api/auth/wechat').get(passport.authenticate('wechat'));

};
