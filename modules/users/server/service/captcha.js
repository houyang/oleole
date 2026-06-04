'use strict';
(function() {
  var Captchapng = require('captchapng'),
      attempts = 3,
        defaultOptions = {
          width: 80,//Set width,default is 256
          height: 30,//Set height,default is 60
          offset: 40,//Set text spacing,default is 40
          quality: 30,//Set pic quality,default is 50
          regenerate: false
        };

  function Captcha() {

  }

  Captcha.prototype.getRandomNum = function() {
    var rand = parseInt(Math.random() * 9000 + 1000);
    return rand;
  };

  Captcha.prototype.generate = function(randomNum, options) {
    var _this = this;

    return function(req, res, next) {
      var num = randomNum || _this.getRandomNum();

      //Test Mode for Verification Code.
      if (process.env.NODE_ENV === 'test' && req.query.test) {
        console.log('Captcha Test Mode: ' + req.query.test);
        var path = require('path');
        num = require(path.resolve('./data/tests/user-data.json')).verificationCode;
      }

      var captcha = new Captchapng(80,30,num); // Width,height,numeric captcha
      captcha.color(0, 0, 0, 0); // First color: background (red, green, blue, alpha)
      captcha.color(80, 80, 80, 255); // Second color: paint (red, green, blue, alpha)
      var img = 'data:image/png;base64,' + captcha.getBase64();
      if (!options) options = defaultOptions;
      if (options.attempts) attempts = options.attempts;
      req.session.captcha = {text: num,attempts: 0};
      res.json(img);
    };
  };

  Captcha.prototype.check = function(req, res, next) {
    if (!req.session.captcha) {
      req.session.captcha = {valid: false, errDesc: 'No Captcha',attempts: 1};
      return next();
    }

    req.session.captcha.attempts = req.session.captcha.attempts + 1;

    if (!req.session.captcha.text) {
      req.session.captcha.valid = false;
      req.session.captcha.errDesc = 'No Captcha';
      return next();
    }

    if (req.session.captcha.attempts > attempts) {
      req.session.captcha.valid = false;
      req.session.captcha.errDesc = 'Too many attempts';
      return next();
    }

    var text = (req.body && req.body.verificationCode) ? req.body.verificationCode : 'NA';
    if (parseInt(req.session.captcha.text) !== text) {
      req.session.captcha.valid = false;
      req.session.captcha.errDesc = 'Text did not match';
      return next();
    }

    req.session.captcha.valid = true;
    req.session.captcha.errDesc = '';

    return next();
  };

  module.exports = Captcha;
})();
