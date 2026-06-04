'use strict';

var Promise = require('promise');

exports.endRequest = function(req) {
  return new Promise(function(resolve, reject) {
    req.end(function(err, res) {
      if (err) return reject(err);
      resolve(res);
    });
  });
};

exports.getCaptcha = function(agent) {
  var req = agent.get('/api/auth/captcha?test=true');
  return this.endRequest(req);
};

exports.signIn = function(agent, credentials) {
  var req = agent.post('/api/auth/signin')
      .send(credentials)
      .expect(200);
  return this.endRequest(req);
};

exports.signUp = function(agent, user) {
  return exports.getCaptcha(agent).then(function(captcha) {
    var req = agent.post('/api/auth/signup')
        .send(user)
        .expect(200);
    return exports.endRequest(req);
  });
};

exports.adminAppSignIn = function(agent, credentials) {
  var req = agent.post('/api/auth/admin-signin')
      .send(credentials)
      .expect(200);
  return this.endRequest(req);
};
