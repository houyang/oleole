'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
    path = require('path'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    config = require(path.resolve('./config/config')),
    mailer = require(path.resolve('./modules/core/server/services/mailer')),
    crypto = require('crypto');

/**
 * Proceeds email verification mail send request
 *
 * @param req
 * @param res
 * @returns {*}
 */
exports.create = function(req, res) {
  if (!req.user) {
    return res.status(400).send({message: 'eInvalidUser'});
  }
  var user = req.user;

  if (user.isEmailVerified) {
    return res.status(400).sendMessage('email_address_verified_already');
  }

  crypto.randomBytes(20, function(err, buffer) {
    user.updateValues({emailVerificationToken: buffer.toString('hex'), verificationTokenExpiry: Date.now() + 86400000})
            .then(function() {
              // First, send the response
              res.status(201).sendMessage('email_verification_request_processed');

              // Second, send mail in the background
              mailer.send(
                  'Verify Email',
                  path.resolve('modules/users/server/templates/resend-email-verification-email.server.view.html'),
                    {
                      user: user,
                      url: config.app.site + '/email-verification/confirm/' + user.emailVerificationToken
                    },
                    user.email,
                    {language: user.getLang()}
                ).catch(console.log.bind(console));
            });
  });
};
