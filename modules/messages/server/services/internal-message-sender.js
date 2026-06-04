'use strict';

var mongoose = require('mongoose'),
    Thread = mongoose.model('Thread'),
    Message = mongoose.model('Message'),
    Promise = require('promise'),
    _ = require('lodash'),
    swig = require('swig'),
    i18n = require('i18n');

/**
 *
 * @param category
 * @param subject
 * @param template
 * @param variables
 * @param createdBy
 * @param options
 * @returns {Promise}
 */
module.exports.send = function(category, subject, template, variables, createdBy, options) {

  if (!options) options = {};

  options = _.extend({
    dualLang: false, // Whether use both language in translation
    language: options.receiver ? options.receiver.getLang() : 'zh'
  }, options);

  variables = _.extend({
    language: options.language
  }, variables);

  if (category !== 'user' && !options[category]) {
    return Promise.reject(new Error(category + ' option is required'));
  }

  if (category === 'user' && !options.receiver) {
    return Promise.reject(new Error('receiver option is required'));
  }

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

  var renderMessage = function() {
    return new Promise(function(resolve, reject) {
      swig.renderFile(template, variables, function(err, emailHtml) {
        if (err) return reject(err); 
        resolve(emailHtml);
      });
    });
  };

  var createThread = function() {
    return new Promise(function(resolve, reject) {
      var thread = new Thread({
        subject: subject,
        createdBy: createdBy,
        viewers: [createdBy],
        category: category,
        receivers: [options.receiver],
        lastMessageSender: createdBy
      });
      if (category !== 'user') {
        thread[category] = options[category];
      }
      thread.save(function(err) {
        if (err) return reject(err); 
        resolve(thread);
      });
    });
  };

  var saveMessage = function(message) {
    return new Promise(function(resolve, reject) {
      message.save(function(err) {
        if (err) return reject(err);
        resolve(message);
      });
    });
  };

  return Promise.all([renderMessage(), createThread()])
        .then(function(res) {

          var message = new Message({
            sender: createdBy,
            thread: res[1],
            isHtml: true,
            body: res[0]
          });

          return saveMessage(message);
        });
};
