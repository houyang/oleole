'use strict';

var nodemailer = require('nodemailer'),
    path = require('path'),
    config = require(path.resolve('./config/config')),
    transport = nodemailer.createTransport(config.mailer.options),
    Promise = require('promise'),
    _ = require('lodash'),
    swig = require('swig'),
    i18n = require('i18n');

/**
 * Sends a mail
 *
 * @param mail
 * @returns {Promise}
 */
exports.sendMail = function(mail) {
  mail = _.extend({
    from: config.mailer.from
  }, mail);

  //If (!mail.from) mail.from = config.mailer.from;

  return new Promise(function(resolve, reject) {
    transport.sendMail(mail, function(error) {
      if (error) return reject(error);

      resolve(mail);
    });
  });
};

/**
 * Sends HTML mail
 *
 * @param subject
 * @param template
 * @param variables
 * @param to
 * @param options
 * @returns {Promise}
 */
exports.send = function(subject, template, variables, to, options) {
  var _this = this;

  if (!options) options = {};

  options = _.extend({
    dualLang: false, // Whether use both language in translation
    language: 'zh'
  }, options);

  variables = _.extend({
    appName: config.app.title,
    language: options.language
  }, variables);

  // Try to prepare translated subject
  if (options.dualLang) {
    var subjects = {
      en: i18n.__({phrase: subject, locale: 'en'}),
      zh: i18n.__({phrase: subject, locale: 'zh'})
    };
    if (subjects.en !== subjects.zh) {
      subject = subjects.en + ' ' + subjects.zh;
    } else {
      subject = subjects[options.language];
    }
  } else {
    subject = i18n.__({phrase: subject, locale: options.language});
  }

  return new Promise(function(resolve, reject) {
    swig.renderFile(template, variables, function(err, emailHtml) {
      if (err) return reject(err);
      var mail = {
        to: to,
        subject: subject,
        html: emailHtml
      };
      if (options.from) mail.from = options.from;
      return resolve(_this.sendMail(mail));
    });
  });
};
