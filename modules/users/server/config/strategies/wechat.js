'use strict';

/**
 * Module dependencies.
 */
var passport = require('passport'),
  url = require('url'),
  WeChat = require('passport-wechat').Strategy,
  users = require('../../controllers/users.server.controller');

module.exports = function(config) {
  // Use wechat strategy
  passport.use(new WeChat({
    appid: config.wechat.clientID,
    appsecret: config.wechat.clientSecret,
    callbackURL: config.wechat.callbackURL,
    scope: 'snsapi_userinfo',
    profileFields: ['id', 'name', 'displayName', 'email', 'photos'],
    passReqToCallback: true
  },
    function(req, accessToken, refreshToken, profile, done) {
      // Set the provider data and include tokens
      var providerData = {};
      providerData.accessToken = accessToken;

      //ProviderData.refreshToken = refreshToken;
      profile = refreshToken;
      providerData.unionid = profile.unionid;

      // Create the user OAuth profile
      var providerUserProfile = {
        //  FirstName: profile.nickname,
        //  lastName: profile.nickname,
        displayName: profile.nickname,
        username: 'wechat.' + profile.unionid,
        email: profile.unionid + '@wechat.qq.com',
        imagePath:{medium: (profile.headimgurl && profile.headimgurl.length) ? profile.headimgurl : undefined},
        provider: 'wechat',
        providerIdentifierField: 'unionid',
        providerData: providerData
      };

      // Save the user OAuth profile
      users.saveOAuthUserProfile(req, providerUserProfile, done);
    }
  ));
};
