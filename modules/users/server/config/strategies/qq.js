'use strict';
/**
* http://wiki.connect.qq.com/get_user_info
*/
/**
 * Module dependencies.
 */
var passport = require('passport'),
  url = require('url'),
  QQStrategy = require('passport-qq').Strategy,
  users = require('../../controllers/users.server.controller');

module.exports = function(config) {
  // Use qq strategy
  passport.use(new QQStrategy({
    clientID: config.qq.clientID,
    clientSecret: config.qq.clientSecret,
    callbackURL: config.qq.callbackURL,
    profileFields: ['id', 'name', 'nickname', 'email', 'figureurl'],
    passReqToCallback: true
  },
    function(req, accessToken, refreshToken, profile, done) {
      if (profile.ret > 0) {
        console.log('qq login error:' + profile.msg);
        return;
      }
      // Set the provider data and include tokens
      var providerData = profile._json;
      providerData.accessToken = accessToken;
      providerData.refreshToken = refreshToken;
      providerData.id = profile.id;

      // Create the user OAuth profile
      var providerUserProfile = {
        firstName: profile.givenName,
        lastName: profile.familyName,
        displayName: profile.nickname,
        email: profile.id + '@qq.com',
        username: 'qq.' + profile.id,
        imagePath:{medium: (providerData.figureurl_qq_1 && providerData.figureurl_qq_1.length) ? providerData.figureurl_qq_1 : undefined},
        provider: 'qq',
        providerIdentifierField: 'id',
        providerData: providerData,
        country: 'CHN',
        state: profile.province,
        city: profile.city
      };
      // Save the user OAuth profile
      users.saveOAuthUserProfile(req, providerUserProfile, done);
    }
  ));
};
