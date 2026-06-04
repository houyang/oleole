'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
  fs = require('fs'),
  path = require('path'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  HttpException = require(path.resolve('./modules/core/server/rest/http-exception')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  mongoose = require('mongoose'),
  async = require('async'),
  passport = require('passport'),
  User = mongoose.model('User'),
  Location = mongoose.model('Location'),
  locationCtrl = require(path.resolve('./modules/locations/server/controllers/locations.server.controller')),
  Promise = require('promise'),
  crypto = require('crypto'),
  mailer = require(path.resolve('./modules/core/server/services/mailer')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  updateInputFilter = require('../../inputfilter/update-inputfilter'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  config = require(path.resolve('./config/config')),
  populateOpts = userCons.USER_POPULATE_OPTION_DEFAULT;

var ROLES = {
  DEFAULT_ROLE: 'user',
  MANAGER: 'manager',
  CAPTAIN: 'captain',
  VOLUNTEER: 'volunteer',
  RECIPIENT: 'recipient'
};

function saveUser(user, req, res) {

  delete user.accountStatus;
  user.save(function(err) {
    if (err) {

      console.log('save user error');
      console.log(err);
      return res.status(400).send({
        message: errorHandler.getErrorMessage(err)
      });
    } else {

      req.login(user, function(err) {
        if (err) {
          console.log('req login error');
          console.log(err);
          res.status(400).send(err);
        } else {
          User.populate(user, populateOpts, function(err, user) {
            res.json(user.toResponseObject());
          });
        }
      });
    }
  });
}

/**
 * Update user details
 */
exports.update = function(req, res) {
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  // Init Variables
  var user = req.user,
  address = {country: 'CHN'};
  // For security measurement we remove the roles from the req.body object
  delete req.body.roles;

  if (req.body.address) {
    address = req.body.address;
  }

  if (!user) {
    return res.status(401).sendMessage('not_authenticated');
  }

  // Merge existing user
  user = _.extend(user, updateInputFilter.filter(req.body));

  if (!user.displayName) {
    if ('en' === user.getLang())
        user.displayName = user.firstName + ' ' + user.lastName;
    else
        user.displayName = user.lastName + user.firstName;
  }

  //Update address if location exists
  if (address) {
    var query = {};
    if (address._id) {
      query = {_id: address._id};

      //Remove _id from address to update
      address = _.omit(address,'_id');
      address = _.omit(address,'__v');

      user.address = address;
      Location.findOneAndUpdate(query, address, {upsert: true, new: true}, function(err, address) {
        if (err) {
          console.log(err);
          return res.status(400).send({message: 'invalid_req_data'});
        }
        user.address._id = address._id;
        saveUser(user,req, res);
      });
    } else {

      //No address at all
      var addrNew = new Location();

      address = _.omit(address,'__v');
      _.merge(addrNew, address);

      addrNew.save(function(err) {
        if (err) {
          console.log('err');
          console.log(err);
          return res.status(400).send({message: 'invalid_req_data'});
        } else {
          user.address = addrNew;
        }

        saveUser(user,req, res);

      });

    }

  } else {
    saveUser(user,req, res);
  }
};

/**
 * Get Users id by keywords
 * @param keywords
 * @returns {Promise}
 */
exports.getUsersIdByKeyword = function(keywords) {
  return new Promise(function(resolve, reject) {
    if (!keywords) {
      return resolve([]);
    }

    var query = User.find();
    keywords = new RegExp(keywords);
    query.or([
        {email: {$regex: keywords, $options: 'i'}},
        {displayName: {$regex: keywords, $options: 'i'}},
        {username: {$regex: keywords, $options: 'i'}},
        {firstName: {$regex: keywords, $options: 'i'}},
        {lastName: {$regex: keywords, $options: 'i'}}
    ]);

    query.select('_id').limit(50).exec(function(err, users) {
      if (err) return reject(err);
      var ids = users.map(function(user) {
        return user._id;
      });
      resolve(ids);
    });
  });

};

/**
 * User list
 */
exports.list = function(req, res) {
  var populateOpts = [{path: 'address', select: 'country state city district zipcode streetAddress'}];

  User.find().limit(10).sort('-created')
    .populate(populateOpts).exec(function(err, users) {
      console.log(err);
      if (err) {
        return res.status(400).send({
          message: 'no_user_found'
        });
      } else {
        res.jsonp(users);
      }
    });
};

exports.search = function(req, res, next) {
  if (!req.query) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  // For the time being: TODO: confirm if keyword used.
  if (req.query.keywords && !req.query.keywords) {
    req.query.keywords = req.query.keywords;
  }
  if (!req.query.keywords && !req.query.online && !req.query.id && !(req.user && req.user.isBackendUser())) {
    return res.status(400).send({
      message: 'No condition provided, please provide keyword or online query param'
    });
  }

  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(
      req.query.page ? req.query.page : 1,
      req.query.limit ? req.query.limit : 10
  );

  var createQuery = function() {
    var query = User.find(), q = {}, queryObject = {query: query};

    if (req.query.keywords) {
      var keywords = new RegExp(req.query.keywords);
      query.or([
          {email: {$regex: keywords, $options: 'i'}},
          {displayName: {$regex: keywords, $options: 'i'}},
          {username: {$regex: keywords, $options: 'i'}},
          {firstName: {$regex: keywords, $options: 'i'}},
          {lastName: {$regex: keywords, $options: 'i'}}
      ]);
    }
    if (req.query.role) {
      query.where({roles: req.query.role});
    }

    if (req.query.roles) {
      if (!Array.isArray(req.query.roles)) {
        query.where({roles: req.query.roles});
      } else {
        query.where({roles: {$in: req.query.roles}});
      }
    }

    if (req.query.online) {
      // Filter online users or not
      var onlineStatus = (req.query.online === 'true' || req.query.online === 1) ? 'online' : 'offline';
      query.where({onlineStatus: onlineStatus});
    }

    if (req.query.id) {
      if (typeof req.query.id === 'string') {
        query.in('_id', req.query.id.split(','));
      } else {
        query.in('_id', req.query.id);
      }
    }
    q.defaultRole = { $nin: [userCons.ROLE_OPERATOR, userCons.ROLE_ADMIN] };

    if (req.query.startDate && !req.query.endDate) {
      q.createdDate = {$gte: req.query.startDate};
    }

    if (!req.query.startDate && req.query.endDate) {
      q.createdDate = {$lt: req.query.endDate};
    }

    if (req.query.startDate && req.query.endDate) {
      q.createdDate = {$gte: req.query.startDate, $lt: req.query.endDate};
    }

    if (req.query.status) {
      q.status = req.query.status;
    }

    query.where(q);

    if (req.query.country || req.query.state || req.query.city || req.query.district) {
      var loc = {owner: 'user'};
      if (req.query.country) {
        loc.country = req.query.country;
      }
      if (req.query.state) {
        loc['state.state'] = req.query.state;
      }
      if (req.query.city) {
        loc['city.city'] = req.query.city;
      }
      if (req.query.district) {
        loc['district.district'] = req.query.district;
      }

      return Location.find(loc).exec().then(function(locations) {
        if (!locations.length) {
          paginator.renderEmptyResponse(res);
          return Promise.reject();
        }

        query.in('address', locations.map(function(location) {
          return location._id;
        }));
        return queryObject;
      });
    }

    return Promise.resolve(queryObject);
  };

  createQuery().then(function(query) {
    query = query.query;
    paginator.createPaginationQuery(query)
        .select(userCons.USER_SEARCH_FIELDS)
            .exec(function(err, users) {
              if (err) return next(err); 

              createQuery().then(function(countQuery) {
                paginator.renderResponse(countQuery.query, users, res);
              });
            });
  });

  /*Promise.all([
      // find the users
      createQuery().then(function(query) {
          query = query.query;
          return Promise.resolve(paginator.createPaginationQuery(query)
              .select('firstName lastName displayName username email imagePath managedSorgId managedVteamId')
              .exec());
      }),
      // count query
      createQuery().then(function(query) {
              return Promise.resolve(query.query.exec());
      })
  ]).then(function(res) {
      var users = res[0];
      var count = res[1];console.log(count);
      paginator.renderResponse(count, users, res);
  }, function(err) {console.log(err.stack); next(err);});*/
};

/**
 * Update profile picture
 */
exports.changeProfilePicture = function(req, res, next) {

  if (!req.user || !req.files || !req.files || !req.files.file) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  var user = req.user;
  var message = null;

  fs.writeFile('./modules/users/client/img/profile/uploads/' + req.files.file.name, req.files.file.buffer, function(uploadError) {
    if (uploadError) return next(uploadError);

    user.imagePath.small = 'modules/users/img/profile/uploads/' + req.files.file.name;
    user.imagePath.medium = 'modules/users/img/profile/uploads/' + req.files.file.name;
    user.imagePath.large = 'modules/users/img/profile/uploads/' + req.files.file.name;
    User.update({_id: req.user._id}, {imagePath: user.imagePath},
            function(saveError) {
              if (saveError) {
                return res.status(400).send({
                  message: errorHandler.getErrorMessage(saveError)
                });
              } else {
                req.login(user, function(err) {
                  if (err) {
                    res.status(400).send(err);
                  } else {
                    res.json(user.toResponseObject());
                    User.populate(user, populateOpts, function(err, user) {
                      res.json(user.toResponseObject());
                    });
                  }
                });
              }
            });
  });
};

/**
 * Send User
 */
exports.me = function(req, res) {
  res.json(req.user.toResponseObject());
};

exports.updateCellphone = function(req, res) {
  if (!req.user || !req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  var user = req.user;

  if (!req.body.cellphone) {
    return res.status(400).send({
      message: 'Cellphone is required'
    });
  }

  if (req.body.verificationToken) {
    if (user.claimedCellphone !== req.body.cellphone || user.cellphoneVerificationToken !== req.body.verificationToken) {
      return res.status(400).sendMessage('invalid_token');
    }

    console.log(user.cellphoneVerificationTokenExpiry);

    if (user.cellphoneVerificationTokenExpiry < Date.now()) {
      return res.status(400).sendMessage('verification_token_expired');
    }

    return user.updateValues({cellphone: req.body.cellphone, claimedCellphone: null, cellphoneVerificationToken: null, cellphoneVerificationTokenExpiry: null})
            .then(function() {
              return res.status(200).send({
                cellphone: user.cellphone,
                message: req.translate('cellphone_changed_successfully')
              });
            });

  }

  crypto.randomBytes(6, function(err, buffer) {
    //@TODO send SMS

    user.updateValues({
      claimedCellphone: req.body.cellphone,
      cellphoneVerificationToken: buffer.toString('hex').substring(0, 6),
      cellphoneVerificationTokenExpiry: Date.now() + 86400000 // 1 day
    }).then(function() {
      return res.status(200).send({
        claimedCellphone: user.claimedCellphone,
        message: req.translate('sms_with_verification_key_sent')
      });
    });
  });
};

exports.verifyEmail = function(req, res, next) {

  if (!req.user || !req.body ) {
    return res.status(400).send({message: 'invalid_req_data'});
  }

  var user = req.user;

  if (!req.body.email) {
    return res.status(400).send({
      message: 'E-mail address is required'
    });
  }
  if ((!req.body.verificationToken) || (user.emailVerificationToken !== req.body.verificationToken)) {
    return res.status(400).sendMessage('invalid_token');
  }

  if (user.verificationTokenExpiry < Date.now()) {
    return res.status(400).sendMessage('verification_token_expired');
  }

  return user.updateValues({emailVerificationToken: null, verificationTokenExpiry: null, isEmailVerified: true})
    .then(function() {
      return res.status(200).send({
        email: req.body.email,
        message: req.translate('email_verified_successfully')
      });
    });
};


exports.requestEmailVerificationCode = function(req, res, next) {

  if (!req.user || !req.body || !req.headers) {
    return res.status(400).send({message: 'invalid_req_data'});
  }

  var user = req.user;
  if (!req.body.email) {
    return res.status(400).send({
      message: 'E-mail address is required'
    });
  }

  /* if (user.provider === 'local' && !req.body.password) {
     return res.status(400).send({
       message: 'Current password is required'
     });
   }*/
   
  if (user.email !== req.body.email){
    return res.status(400).send({message: 'invalid_req_data'});
  }
  else{

    crypto.randomBytes(6, function(err, buffer) {
      var token = buffer.toString('hex').substring(0, 6);
      // Send mail in the background
      mailer.send(
        'Verify Email',
        path.resolve('modules/users/server/templates/request-email-verification-email.server.view.html'),
        {
          user: user,
          token: token,
          email: req.body.email,
          url: config.app.site + '/email-verification/confirm/' + token
        },
        req.body.email,
        {dualLang: false, language: user.getLang()}
      ).catch(console.log.bind(console));

      user.emailVerificationToken = token;
      user.verificationTokenExpiry = Date.now() + 86400000; // 1 day

      user.save(function(err) {
        if (err) return next(err);
        return res.status(200).send({
          message: req.translate('update_email.email_sent')
        });
      });
    });
  }
};


exports.updateEmail = function(req, res, next) {

  if (!req.user || !req.body || !req.headers) {
    return res.status(400).send({message: 'invalid_req_data'});
  }

  var user = req.user;

  if (!req.body.email) {
    return res.status(400).send({
      message: 'E-mail address is required'
    });
  }
  if (req.body.verificationToken) {
    if ((user.claimedEmail && user.claimedEmail !== req.body.email) || user.emailVerificationToken !== req.body.verificationToken) {
      return res.status(400).sendMessage('invalid_token');
    }

    if (user.verificationTokenExpiry < Date.now()) {
      return res.status(400).sendMessage('verification_token_expired');
    }

    return user.updateValues({email: req.body.email, claimedEmail: null, emailVerificationToken: null, verificationTokenExpiry: null, isEmailVerified: true})
            .then(function() {
              return res.status(200).send({
                email: req.body.email,
                message: req.translate('email_changed_successfully')
              });
            });

  }
  if (user.provider === 'local' && !req.body.password) {
    return res.status(400).send({
      message: 'Current password is required'
    });
  }

  if (user.provider === 'local' && !user.authenticate(req.body.password)) {
    return res.status(400).sendMessage('authentication.invalid_password');
  }

  if (user.email === req.body.email && user.isEmailVerified) {
    return res.status(400).sendMessage('update_email.same_email');
  }

  User.findOne({email: req.body.email}).exec(function(err, emailUser) {
    if (err) return next(err);

    if (emailUser && emailUser.username !== user.username) {
      return res.status(400).sendMessage('email_taken');
    }

    crypto.randomBytes(6, function(err, buffer) {
      var token = buffer.toString('hex').substring(0, 6);

      // Send mail in the background
      mailer.send(
          'Verify Email',
          path.resolve('modules/users/server/templates/request-email-verification-email.server.view.html'),
                {
                  user: user,
                  token: token,
                  email: req.body.email,
                  url: config.app.site + '/email-verification/confirm/' + token
                },
                req.body.email,
                {dualLang: false, language: user.getLang()}
            ).catch(console.log.bind(console));

      user.claimedEmail = req.body.email;
      user.emailVerificationToken = token;
      user.verificationTokenExpiry = Date.now() + 86400000; // 1 day

      user.save(function(err) {
        if (err) return next(err);
        return res.status(200).send({
          claimedEmail: user.claimedEmail,
          message: req.translate('update_email.email_sent')
        });
      });
    });
  });
};

exports.updateWizard = [
    middlewares.requiredFields(['status']),
    function(req, res, next) {
      if (req.body.status === 'ongoing' && !req.body.step) {
        return next(new HttpException(400, req.translate('missing_required_field', {field: 'step'})));
      }
      var user = req.user;

      user.wizard = req.body;

      user.save(function(err) {
        if (err) {
          return res.status(400).sendMessage(err);
        }

        return res.status(200).send(user.toResponseObject());
      });
    }
];

exports.deactivate = [
    middlewares.authorization(function(req) {
      return req.user.isBackendUser();
    }),
    function(req, res, next) {
      if (!req.profile) {
        return res.status(404).sendMessage('not_found');
      }

      User.update({_id: req.profile._id}, {status: 'deactive'}, {runValidators: true}, function(err) {
        if (err) return next(err);

        return res.status(201).sendMessage('user_deactivated');
      });
    }
];

exports.activate = [
    middlewares.authorization(function(req) {
      return req.user.isBackendUser();
    }),
    function(req, res, next) {
      if (!req.profile) {
        return res.status(404).sendMessage('not_found');
      }

      User.update({_id: req.profile._id}, {status: 'active'}, {runValidators: true}, function(err) {
        if (err) return next(err);

        return res.status(201).sendMessage('user_activated');
      });
    }
];

exports.remove = [
    middlewares.authorization(function(req) {
      return req.user.isSiteAdmin();
    }),
    function(req, res, next) {
      if (!req.profile) {
        return res.status(404).sendMessage('not_found');
      }

      var removeUser = function() {
        return new Promise(function(resolve, reject) {
          req.profile.remove(function(err) {
            if (err) return reject(err);
            resolve();
          });
        });
      };

      var removePlayerProfile = function() {
        return new Promise(function(resolve, reject) {
          //TODO
        });
      };

      var removeRefereeProfile = function() {
        return new Promise(function(resolve, reject) {
          //TODO
        });
      };

      Promise.all([removeUser(), removePlayerProfile(), removeRefereeProfile()])
            .then(function() {
              res.status(204).send();
            }, function(err) {
              next(err);
            });
    }
];
