'use strict';

module.exports = function(app) {

  var wechats = require('../controllers/wechats.server.controller');

  app.route('/api/wechats')
      //.get(wechats.verifyWechatCbUrl)
      .post(wechats.processReply);

  // App.route('/api/wechatsdebug')
  //.get(wechats.verifyWechatCbUrl)
  //
  //    .post(wechats.processReplyDebug);
};
