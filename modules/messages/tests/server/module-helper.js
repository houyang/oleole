'use strict';

var path = require('path'),
    helper = require(path.resolve('./modules/core/tests/server/helper'));

exports.createThread = function(agent, doc, expectedStatus) {
  expectedStatus = expectedStatus || 201;

  var req = agent.post('/api/threads')
      .send(doc)
      .expect(expectedStatus);
  return helper.endRequest(req);
};

exports.loadThread = function(agent, threadId) {
  var req = agent.get('/api/threads/' + threadId)
      .expect(200);

  return helper.endRequest(req);
};
