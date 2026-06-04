'use strict';

module.exports = function(app) {

  var threads = require('../controllers/threads.server.controller');

  app.route('/api/threads')
      .post(threads.create)
      .get(threads.search);

  app.route('/api/threads/unread-count')
      .get(threads.countUnread);

  app.route('/api/threads/:threadId')
      .get(threads.read);

  app.route('/api/threads/:threadId/receivers')
      .post(threads.addReceiver);

  threads.threadById.forEach(function(middleware) {
    app.param('threadId', middleware);
  });
};
