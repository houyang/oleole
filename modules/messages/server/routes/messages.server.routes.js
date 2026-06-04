'use strict';

module.exports = function(app) {

  var messages = require('../controllers/messages.server.controller');

  app.route('/api/threads/:threadId/messages')
  .post(messages.create)
          .get(messages.list);
};
