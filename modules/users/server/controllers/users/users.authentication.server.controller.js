'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
    path = require('path'),
    errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
    mongoose = require('mongoose'),
    passport = require('passport'),
    User = mongoose.model('User'),
    Oplayer = mongoose.model('Oplayer'),
    Oreferee = mongoose.model('Oreferee'),
    Ocoach = mongoose.model('Ocoach'),
    Location = mongoose.model('Location'),
    locationCtrl = require(path.resolve('./modules/locations/server/controllers/locations.server.controller')),
    userRoleCtrl = require(path.resolve('./modules/users/server/controllers/users/user-roles.server.controller')),
    Captcha = require(path.resolve('./modules/users/server/service/captcha')),
    captchaRandNum,
    mailer = require(path.resolve('./modules/core/server/services/mailer')),
    crypto = require('crypto'),
    createInputFilter = require('../../inputfilter/create-inputfilter'),
    config = require(path.resolve('./config/config')),
    userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
    populateOpts = userCons.USER_POPULATE_OPTION_DEFAULT;

/**
 * Only en zh is supported when user signup, force user uses 'zh' if the browser locale is not en/zh
 */
var getValidLang = function(lang) {
  if ((lang === 'en') || (lang.indexOf('en') !== -1))
      return 'en';
  return 'zh';
};
var createAgent = function (user, cb) { 
  var AgentModel;
  var role = user.defaultRole;
  if (role !== userCons.ROLE_PLAYER && role !== userCons.ROLE_REFEREE && role !== userCons.ROLE_COACH) {
    return cb(null, null); //do nothing
  }
  switch (role)
  {
    case userCons.ROLE_PLAYER:
      AgentModel = Oplayer;
      break;
    case userCons.ROLE_REFEREE:
      AgentModel = Oreferee;
      break;
    case userCons.ROLE_COACH:
      AgentModel = Ocoach;
      break;
    default:
      return cb(null, 'invalid_req_data');
  }

  AgentModel.findOne({user: user._id})
          .exec(function(err, agent) {
            if (err) return cb(null, err);
            if (agent) return cb(agent, null); 
            
            agent = new AgentModel({user: user});
            agent.save(function(err) {
              if (err) return cb(null, err); 
              
              return cb(agent, null);
            });
          });
      
};
    
    
/**
 * Signup
 */
exports.signup = function(req, res) {
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  //Check for captcha session validation
  if (!req.session.captcha.valid) {
    return res.status(400).sendMessage('invalid_captcha');
  } 
 
  // For security measurement we remove the roles from the req.body object
  delete req.body.roles; 
  //set filtered default role
  var defaultRole = req.body.defaultRole;
  if (!defaultRole){
    defaultRole = userCons.ROLE_PLAYER;
  }
  if (userCons.FUNC_ROLES.indexOf(defaultRole) === -1) {
    defaultRole = userCons.ROLE_PLAYER;
    req.body.defaultRole = defaultRole;
  }

  // Init Variables
  var user = new User(createInputFilter.filter(req.body));
  var message = null;

  // Add missing user fields
  user.provider = 'local';
  user.displayName = user.username;
  user.isEmailVerified = false;
  user.language = getValidLang(user.language);

  crypto.randomBytes(20, function(err, buffer) {
    var token = buffer.toString('hex');
    user.emailVerificationToken = token;
    user.verificationTokenExpiry = Date.now() + 86400000; // 1 day
    if (user.email) {
      mailer.send(
      'Verify Email',
      path.resolve('modules/users/server/templates/newuser-email-verification-email.server.view.html'),
                {
                  user: user,
                  url: config.app.site + '/email-verification/confirm/' + token
                },
                user.email,
                {dualLang: false, language: user.getLang()}
            ).catch(console.log.bind(console));
    }

    // Save the user
    //add default role to roles: default role is func role only
    if ((userCons.FUNC_ROLES.indexOf(defaultRole) !== -1) && (user.roles.indexOf(defaultRole) === -1)) {
      user.roles.push(defaultRole);
    }
    
    //set default location
    var location = new Location({country: 'USA', owner: 'user'});

    //Save address
    location.save(function(err) {
      if (err) {
        console.log(err);
        return res.status(400).send(err);
      }

      user.address = location;
      user.save(function(err) {
        if (err) {
          console.log(err);
          return res.status(400).sendValidationMessage(err);
        } else {
          // Remove sensitive data before login
          user.password = undefined;
          user.salt = undefined; 
          createAgent(user, function(agent, error) {
            if (error)
              return res.status(400).sendMessage(error);
     
            req.login(user, function(err) {
                if (err) return res.status(400).send(err);

                user.populate('address', function(err, user) {
                  res.json(user.toResponseObject()); 
                });
              });
          });
        }
      });
    });
  });

};

exports.createByManager = function(req, res) {
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  // For security measurement we remove the roles from the req.body object
  delete req.body.roles;

  // Init Variables
  var user = new User(createInputFilter.filter(req.body));
  // Add missing user fields
  user.provider = 'local';
  if (!user.displayName)
    user.displayName = user.username;
  
  user.isEmailVerified = false;

  crypto.randomBytes(20, function(err, buffer) {
    var token = buffer.toString('hex');
    user.emailVerificationToken = token;
    user.verificationTokenExpiry = Date.now() + 86400000; // 1 day
    /*
        res.render(path.resolve('modules/users/server/templates/email-verification-email'), {
            name: user.displayName,
            appName: config.app.title,
            url: config.app.site + '/api/auth/verify-email/' + token
        }, function(err, emailHTML) {
            var transport = nodemailer.createTransport(config.mailer.options);
            var mail = {
                to: user.email,
                from: config.mailer.from,
                subject: 'Verify Email',
                html: emailHTML
            };
            transport.sendMail(mail);
        });*/
        
    // Save the user
    //set default location
    var location = new Location({country: 'USA', owner: 'user'});

    //Save address
    location.save(function(err) {
      if (err) {
        console.log(err);
        return res.status(400).send(err);
      }
      user.address = location;
      user.roles = ['user'];
      if (req.body.defaultRole) {
        var defaultRole = user.body.defaultRole;
        if (!defaultRole){
          defaultRole = userCons.ROLE_PLAYER;
        }
        if ((userCons.FUNC_ROLES.indexOf(defaultRole) !== -1) && (user.roles.indexOf(defaultRole) === -1)) {
          user.roles.push(defaultRole);
        }
      }

      user.save(function(err) {
        if (err) {
          return res.status(400).send({
            message: errorHandler.getErrorMessage(err)
          });
        } else {
          // Remove sensitive data before login
          user.password = undefined;
          user.salt = undefined;
          createAgent(user, function(agent, error) {
            if (error)
              return res.status(400).sendMessage(error);
            res.json(user.toResponseObject());
          });
        }
      });
    });
  });
};

/**
 * Signin after passport authentication
 */
exports.signin = function(req, res, next) {
  var ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  passport.authenticate('local', function(err, user, info) {
    if (err || !user) {
      res.status(400).send(info);
    } else {
      // Remove sensitive data before login

      user.password = undefined;
      user.salt = undefined;
      user.providerData = {};
      user.additionalProvidersData = {};
      if ((user.roles.indexOf(userCons.ROLE_ADMIN) !== -1) || (user.roles.indexOf(userCons.ROLE_OPERATOR) !== -1)) {
        return res.status(400).send({message: req.translate('account_not_user')});
      }
      if (req.body.rememberMe) {
        req.session.cookie.maxAge = 2592000000; // 30*24*60*60*1000 Remember 'me' for 30 days
      } else {
        req.session.cookie.expires = false;
      }

      req.login(user, function(err) {
        if (err) {
          res.status(400).send(err);
        } else {
          res.json(user.toResponseObject());
        }
      });
    }
  })(req, res, next);
};
/**
 *  Signout and redirect to Signin
 */
exports.initAdminSignin = function(req, res) {
  req.logout();
  res.redirect('/authentication/signin');
};

/**
 * Signin after passport authentication
 */
exports.adminSignin = function(req, res, next) {

  var ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  console.log(ip);
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  passport.authenticate('local', function(err, user, info) {

    if (err || !user) {
      console.log(err);
      res.status(400).send(info);
    } else {
      // Remove sensitive data before login
      user.password = undefined;
      user.salt = undefined;
      user.providerData = {};
      user.additionalProvidersData = {};

      if ((user.roles.indexOf(userCons.ROLE_ADMIN) === -1) && (user.roles.indexOf(userCons.ROLE_OPERATOR) === -1)) {
        return res.status(400).send({message: req.translate('user_not_admin')});
      }

      req.login(user, function(err) {
        if (err) {
          console.log(err);
          res.status(400).send(err);
        } else {
          res.json(user.toResponseObject());
        }
      });
    }
  })(req, res, next);
};

/**
 * Signout
 */
exports.signout = function(req, res) {
  req.logout();
  res.redirect('/');
};

/**
 *  Signout and redirect to Signin
 */
exports.initSignin = function(req, res) {
  req.logout();
  res.redirect('/authentication/signin');
};

/**
 *  Signout and redirect to Signup
 */
exports.initSignup = function(req, res) {
  req.logout();
  res.redirect('/authentication/signup');
};
/**
 * OAuth callback
 */
exports.oauthCallback = function(strategy) {
  return function(req, res, next) { 

    passport.authenticate(strategy, function(err, user, redirectURL) {
      console.log('oauthCallback after authenticate: ' + redirectURL);

      if (err || !user) {
        console.log(err);
        return res.redirect('/authentication/signin');
      }
      req.login(user, function(err) {
        if (err) {
          return res.redirect('/authentication/signin');
        }

        return res.redirect(redirectURL || '/');
      });
    })(req, res, next);
  };
};

/**
 * Helper function to save or update a OAuth user profile
 */
exports.saveOAuthUserProfile = function(req, providerUserProfile, done) {
  if (!req.user) {
    // Define a search query fields
    var searchMainProviderIdentifierField = 'providerData.' + providerUserProfile.providerIdentifierField;
    var searchAdditionalProviderIdentifierField = 'additionalProvidersData.' + providerUserProfile.provider + '.' + providerUserProfile.providerIdentifierField;

    // Define main provider search query
    var mainProviderSearchQuery = {};
    mainProviderSearchQuery.provider = providerUserProfile.provider;
    mainProviderSearchQuery[searchMainProviderIdentifierField] = providerUserProfile.providerData[providerUserProfile.providerIdentifierField];

    // Define additional provider search query
    var additionalProviderSearchQuery = {};
    additionalProviderSearchQuery[searchAdditionalProviderIdentifierField] = providerUserProfile.providerData[providerUserProfile.providerIdentifierField];

    // Define a search query to find existing user with current provider profile
    var searchQuery = {
      $or: [mainProviderSearchQuery, additionalProviderSearchQuery]
    };

    User.findOne(searchQuery, function(err, user) {
      if (err) {
        return done(err);
      } else {
        if (!user) {
          var possibleUsername = providerUserProfile.username || ((providerUserProfile.email) ? providerUserProfile.email.split('@')[0] : '');
          //TODO: search based on email too
          User.findUniqueUsername(possibleUsername, null, function(availableUsername) {
            user = new User({
              firstName: providerUserProfile.firstName,
              lastName: providerUserProfile.lastName,
              username: providerUserProfile.username || availableUsername,
              displayName: providerUserProfile.displayName,
              email: providerUserProfile.email,
              defaultRole: userCons.ROLE_PLAYER,
              imagePath: {small: providerUserProfile.imagePath,
                medium: providerUserProfile.imagePath,
                large: providerUserProfile.imagePath},
              provider: providerUserProfile.provider,
              providerData: providerUserProfile.providerData
            });
            
            user.roles = [userCons.ROLE_USER, userCons.ROLE_PLAYER];

            locationCtrl.createLocationFromObject(_.merge(providerUserProfile, {owner: 'user'}), function(err, location) {
              if (err) throw err;

              user.address = location;

              // And save the user
              user.save(function(err) {
                return done(err, user);
              });
            });
          });
        } else {

          if (user.provider === providerUserProfile.provider &&
          (!user.imagePath || !user.imagePath.medium || (user.imagePath.medium !== providerUserProfile.imagePath) || (user.displayName !== providerUserProfile.displayName))) {
            //Display name or profile image changed
            user.imagePath = {
              small: providerUserProfile.imagePath,
              medium: providerUserProfile.imagePath,
              large: providerUserProfile.imagePath};
            user.displayName = providerUserProfile.displayName;

            user.save(function(err) {
              return done(err, user, '/settings/profile');
            });
          } else {
            return done(err, user);
          }
        }
      }
    });
  } else {
    // User is already logged in, join the provider data to the existing user
    var user = req.user;

    // Check if user exists, is not signed in using this provider, and doesn't have that provider data already configured
    if (user.provider !== providerUserProfile.provider && (!user.additionalProvidersData || !user.additionalProvidersData[providerUserProfile.provider])) {
      // Add the provider data to the additional provider data field
      if (!user.additionalProvidersData) user.additionalProvidersData = {};
      user.additionalProvidersData[providerUserProfile.provider] = providerUserProfile.providerData;

      // Then tell mongoose that we've updated the additionalProvidersData field
      user.markModified('additionalProvidersData');

      // And save the user
      user.save(function(err) {
        return done(err, user, '/settings/settings');
      });
    } else {
      return done(new Error('User is already connected using this provider'), user);

    }
  }
};

/**
 * Remove OAuth provider
 */
exports.removeOAuthProvider = function(req, res, next) {
  var user = req.user;
  var provider = req.params.provider;

  if (user && provider) {
    // Delete the additional provider
    if (user.additionalProvidersData[provider]) {
      delete user.additionalProvidersData[provider];

      // Then tell mongoose that we've updated the additionalProvidersData field
      user.markModified('additionalProvidersData');
    }

    user.save(function(err) {
      if (err) {
        return res.status(400).send({
          message: errorHandler.getErrorMessage(err)
        });
      } else {
        req.login(user, function(err) {
          if (err) {
            res.status(400).send(err);
          } else {
            res.json(user.toResponseObject());
          }
        });
      }
    });
  }
};
/**
 * Redirect the user to the wechat sign in page
 */
exports.signinWechat = function(req, res) {
  var url = 'https://open.weixin.qq.com/connect/qrconnect?appid=' + config.wechat.clientID +
          '&redirect_uri=' + config.wechat.callbackURL + '&response_type=code&scope=snsapi_login&state=#wechat_redirect';
  res.redirect(url);
};
/**
 * Redirect the user to the qq sign in page
 */
exports.signinQQ = function(req, res) {
  var url = 'http://openapi.qzone.qq.com/oauth/show?which=Login&display=pc&client_id=' + config.qq.clientID +
          '&redirect_uri=' + config.qq.callbackURL + '&scope=get_user_info&response_type=token';
  res.redirect(url);
};

/**
 * Email verification GET from email token
 */
exports.validateVerificationToken = function(req, res) {
  if (!req.params) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  User.findOne({
    emailVerificationToken: req.params.token,
    verificationTokenExpiry: {
      $gt: Date.now()
    }
  }, function(err, user) {
    if (!user) {
      //Return res.redirect('/email-verification/invalid');
      return res.status(400).sendMessage('invalid_token');
    }

    if (user.isEmailVerified) {
      //Return res.redirect('/email-verification/invalid');
      return res.status(400).sendMessage('email_address_verified_already');
    }

    user.updateField('isEmailVerified', true).then(function() {
      return res.status(200).sendMessage('email_address_verified');
    });
  });
};

/**
 * Wechat verification GET from ui
 */
exports.validateWechatToken = function(req, res) {

  if (!req.user || !req.body) {
    return res.status(400).send({message: 'eInvalidUser'});
  }
  var user = req.user;
  if (user.username !== req.body.username)
          return res.status(400).send({message: 'eInvalidUser'});

  User.findOne({
    username: req.body.username,
    wechatVerificationToken: req.body.wechatKey,
    wechatTokenExpireDate: {
      $gt: Date.now()
    }
  }, function(err, user) {
    if (!user) {
      return res.status(400).send({message: 'eInvalidData'});
    }

    user.updateField('isWechatVerified', true).then(function() {
      return res.status(200).send({message: 'iWechatVerified'});
    });
  });
};
/**
 *
 * Get the user account status
 */
exports.getAccountStatus = function(req, res) {

  if (!req.user)
        return res.status(400).send({message: 'eInvalidUser'});

  User.findOne({
    username: req.user.username
  }, function(err, user) {
    if (!user) {
      return res.status(400).send({message: 'eInvalidData'});
    }
    var accountStatus = {};
    accountStatus.username = user.username;
    accountStatus.defaultRole = user.defaultRole;
    accountStatus.isSocialAccountSet = user.isSocialAccountSet() ;
    accountStatus.isEmailSet = user.isEmailSet() ;
    accountStatus.isAvtarSet = user.isAvtarSet() ;
    accountStatus.userInfoCompletePert = user.getUserInfoCompletePert() ;
    accountStatus.accountCompletePerc = user.getAccountCompletePerc();
    if (user.wizard)
        accountStatus.wizardStatus = user.wizard.status;

    return res.json(accountStatus);
  });

};
