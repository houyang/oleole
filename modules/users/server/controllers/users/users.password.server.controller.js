'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
    path = require('path'),
    config = require(path.resolve('./config/config')),
    errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
    mongoose = require('mongoose'),
    passport = require('passport'),
    User = mongoose.model('User'),
    mailer = require(path.resolve('./modules/core/server/services/mailer')),
    async = require('async'),
    crypto = require('crypto');

/**
 * Forgot for reset password (forgot POST)
 */
exports.forgot = function(req, res, next) {
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  if (!req.session.captcha.valid) {
    return res.status(400).sendMessage('invalid_captcha');
  }
  async.waterfall([
  // Generate random token
        function(done) {
          crypto.randomBytes(20, function(err, buffer) {
            var token = buffer.toString('hex');
            done(err, token);
          });
        },
        // Lookup user by username
        function(token, done) {
          if (!req.body.username) {
            return res.status(400).sendMessage('required_username');
          }

          User.findOne({
            username: req.body.username
          }, '-salt -password', function(err, user) {
            if (!user) {
              return res.status(400).sendMessage('deUsernameNotExist');
            } else if (user.provider !== 'local') {
              return res.status(400).sendMessage('forgot_password.invalid_provider', {provider: req.translate(user.provider)});
            } else {
              if (!user.email)
                  return res.status(400).sendMessage('forgot_password.no_email');

              user.resetPasswordToken = token;
              user.resetPasswordExpires = Date.now() + 3600000; // 1 hour

              user.save(function(err) {
                done(err, token, user);
              });
            }
          });
        },
        function(token, user, done) {
          mailer.send(
              'email_subject.password_reset',
              path.resolve('modules/users/server/templates/reset-password-email.server.view.html'),
                {
                  user: user,
                  url: config.app.site + '/api/auth/reset/' + token
                },
                user.email,
                {language: user.getLang()}
            )
                .then(function() {
                  res.sendMessage('forgot_password.email_sent');
                  done();
                }, function(err) {
                  done(err);
                });
        }
    ], function(err) {
      console.log(err);
      if (err) return next(err);
    });
};

/**
 * Recover Userame
 */
exports.recoverUsername = function(req, res, next) {

  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  if (!req.session.captcha.valid) {
    return res.status(400).sendMessage('invalid_captcha');
  }
  async.waterfall([
      // Lookup user by email and cellphone
        function(done) {
          if (!req.body.email && !req.body.cellphone) {
            return res.status(400).send({message: 'Atleast one of E-mail address or cellphone is required'});
          }

          var q = {}, notFoundMessage;

          if (req.body.email) {
            q.email = req.body.email;
            notFoundMessage = 'no_account_with_email';
          }

          if (req.body.cellphone) {
            q.cellphone = req.body.cellphone;
            notFoundMessage = 'no_account_with_username';
          }

          User.findOne(q).exec(function(err, user) {
            if (!user) {
              return res.status(400).sendMessage(notFoundMessage);
            }
            done(err,user);
          });
        },
        function(user, done) {
          mailer.send(
              'subject.recover_username',
              path.resolve('modules/users/server/templates/recover-username-email.server.view.html'),
                {
                  user: user
                },
                user.email,
                {dualLang: false, language: user.getLang()}
            )
                .then(function() {
                  res.sendMessage('forgot_username.email_sent');
                  done();
                });
        }
    ]);

};

/**
 * Reset password GET from email token
 */
exports.validateResetToken = function(req, res) {

  if (!req.params) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  User.findOne({
    resetPasswordToken: req.params.token,
    resetPasswordExpires: {
      $gt: Date.now()
    }
  }, function(err, user) {
    if (!user) {
      return res.redirect('/password/reset/invalid');
    }

    res.redirect('/#!/password/reset/' + req.params.token);
  });
};

/**
 * Reset password POST from email token
 */
exports.reset = function(req, res, next) {
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  // Init Variables
  var passwordDetails = req.body;
  var message = null;

  async.waterfall([

        function(done) {
          User.findOne({
            resetPasswordToken: req.params.token,
            resetPasswordExpires: {
              $gt: Date.now()
            }
          }, function(err, user) {
            if (!err && user) {
              if (passwordDetails.newPassword === passwordDetails.verifyPassword) {
                user.password = passwordDetails.newPassword;
                user.resetPasswordToken = undefined;
                user.resetPasswordExpires = undefined;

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
                        // Return authenticated user
                        res.json(user.toResponseObject());

                        done(err, user);
                      }
                    });
                  }
                });
              } else {
                return res.status(400).sendMessage('passwords_not_match');
              }
            } else {
              return res.status(400).sendMessage('invalid_password_request_token');
            }
          });
        },
        // If valid email, send reset email using service
        function(user) {
          mailer.send(
              'subject.password_changed',
              path.resolve('modules/users/server/templates/reset-password-confirm-email.server.view.html'),
                {
                  user: user
                },
                user.email,
                {dualLang: false, language: user.getLang()}
            ).catch(console.log.bind(console));
        }
    ]);
};

/**
 * Change Password
 */
exports.changePassword = function(req, res, next) {
  if (!req.body) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  // Init Variables
  var passwordDetails = req.body;
  var message = null;

  if (passwordDetails.newPassword) {
    User.findById(req.user.id, function(err, user) {
      if (!err && user) {
        if (user.authenticate(passwordDetails.currentPassword)) {
          if (passwordDetails.newPassword === passwordDetails.verifyPassword) {
            user.password = passwordDetails.newPassword;

            user.save(function(err) {
              if (err) return res.status(400).sendValidationMessage(err);

              req.login(user, function(err) {
                if (err) {
                  res.status(400).send(err);
                } else {
                  res.sendMessage('password_changed_successfully');
                }
              });
            });
          } else {
            res.status(400).sendMessage('passwords_not_match');
          }
        } else {
          res.status(400).sendMessage('current_password_incorrect');
        }
      } else {
        res.status(400).send({
          message: 'User is not found'
        });
      }
    });
  } else {
    res.status(400).send({
      message: 'Please provide a new password'
    });
  }
};
