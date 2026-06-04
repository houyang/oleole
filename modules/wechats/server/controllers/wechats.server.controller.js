'use strict';
/**
POST /api/wechats?signature=2d35bc55c8b6ded5488210f10d68e0a16b3eccb8&timestamp=1431624192&nonce=243041161 200 14.411 ms - -
subscription
{ ToUserName: 'gh_3626b12b3640',
  FromUserName: 'oEiv6s_66BujNaY-D2QESnM34s6A',
  CreateTime: '1431624706',
  MsgType: 'event',
  Event: 'subscribe',
  EventKey: '' }

{ ToUserName: 'gh_3626b12b3640',
  FromUserName: 'oEiv6s_mUv3l2FMg0q51UeUF4vNI',
  CreateTime: '1431624192',
  MsgType: 'text',
  Content: 'Bhh',
  MsgId: '6148779085007588683' }

{ ToUserName: 'gh_3626b12b3640',
  FromUserName: 'oEiv6s_mUv3l2FMg0q51UeUF4vNI',
  CreateTime: '1431626154',
  MsgType: 'voice',
  MediaId: 'bJl7uyYkZ4C-z9t8tb-WdnD4wjfzoUaRZO1r118qD1cRgzLt7I8bd2r4nHtQ666l',
  Format: 'amr',
  MsgId: '6148787511733423603',
  Recognition: '' }

  POST /api/wechats?signature=b6f4ac471df7f2ab91713e6a587e094303a453c0&timestamp=1431626155&nonce=383363192 200 1.992 ms - -
middleware reg
{ ToUserName: 'gh_3626b12b3640',
  FromUserName: 'oEiv6s_mUv3l2FMg0q51UeUF4vNI',
  CreateTime: '1431626246',
  MsgType: 'image',
  PicUrl: 'http://mmbiz.qpic.cn/mmbiz/VJbsepEB17V3jzWwPocKwL4QdSBgIA4UvovAwe8qzLCcLknhBjmefYKDOF1Z44yyMypve0Iub9LMhowBubZldw/0',
  MsgId: '6148787906870414844',
  MediaId: 'zuz0K1Y7SeYLD1x_OqpIZvUbUo_cZFgHHJlNXiPST9CQn4SuZpF7Q1Ca4ZcDO2Fn' }

{ ToUserName: 'gh_3626b12b3640',
  FromUserName: 'oEiv6s_mUv3l2FMg0q51UeUF4vNI',
  CreateTime: '1431626407',
  MsgType: 'shortvideo',
  MediaId: 'R8fsF7k6qTQcDeXFZgdBcV5P-bQUZ8I1PbQWGbPNKMD7EsYS4QlHRIBXNSjTHh6d',
  ThumbMediaId: 'wXF-OdNYEFU6AUrm3JrhCZyJ-iZXxVMb7gVcrPp7-iynvkLfAYwadDNk4KhV1pvs',
  MsgId: '6148788598360149512' }

*/
var mongoose = require('mongoose'),
    _ = require('lodash'),
    path = require('path'),
    User = mongoose.model('User'),
    config = require(path.resolve('./config/config')),
    errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller'));
var wechat = require('wechat');

var verifyWechatIP = function(req, res) {
  var ip = req.header('x-forwarded-for');
  console.log(ip);
  if (ip === config.wechat.ip) {
    return true;
  } else {
    return false;
  }

};
exports.verifyWechatCbUrl = function(req, res) {

  console.log(req.query);
  if (wechat.checkSignature(req.query, config.wechat.token)) {
    res.send(req.query.echostr);
  } else {

    res.jsonp(req.query);
  }

};
var generateWechatKey = function(req, res, next, username, wechatUser) {
  User.findOne({
    username: username
  }, function(err, user) {
    if (!user) {
      res.reply(
            {
              type: 'text',
              content: '无此用户。'
            });
      return;
    }

    if (user.status === 'deactive') {
      res.reply(
            {
              type: 'text',
              content: '无效用户。'
            });
      return;
    }
    var key = Math.round(1000000 * Math.random());

    user.updateValues({wechatVerificationToken: key, wechatId: wechatUser, verifyWechat: Date.now() + 86400000}).then(function() {
      res.reply(
            {
              type: 'text',
              content: key
            });

    });
    return;
  });
};

exports.processReply = function(req, res, next) {
  console.log('processReply');
  console.log(req.weixin);
  if (!verifyWechatIP(req, res)) {

    console.log('post from unrecongnized ip=' + req.header('x-forwarded-for'));
    res.send('');
    return;
  }
  if (!wechat.checkSignature(req.query, config.wechat.token)) {
    console.log('Invalid post from originalUrl=' + req.originalUrl);
    console.log('Invalid post from query=' + req.query);
    return;
  }

  //Wechat(config.wechat.token, function(req, res, next){

  if (!req.weixin) {
    console.log('no msg');
    res.send('');
    return;
  }
  var message = req.weixin;
  var siteMsg = '请访问网站：' + config.app.title + '(' + config.app.site + ')';

  //Event
  if (message.MsgType === 'event') {
    //Event
    if (message.Event === 'subscribe') {
      //Subcribe
      res.reply(
          {
            type: 'text',
            content: '谢谢订阅养老志愿服务。' + siteMsg
          });
    } else if (message.Event === 'unsubscribe') {
      //Unsubcribe
      res.reply(
          {
            type: 'text',
            content: '很遗憾您取消订阅养老志愿服务。' + siteMsg
          });
    }

  } else if (message.MsgType === 'text') {
    //Text
    var msg = message.Content.trim();
    var wechatUser = message.FromUserName;
    if ((msg.indexOf('u:') === 0) || (msg.indexOf('U:') === 0)) {
      msg = msg.substr(2);
      generateWechatKey(req, res, next, msg, wechatUser);
    } else if (msg.indexOf('u：') === 0) {
      msg = msg.substr('u：'.length);
      generateWechatKey(req, res, next, msg, wechatUser);
    } else {
      res.reply({
        content: '谢谢所送信息：' + message.Content,
        type: 'text'
      });

    }

  } else {
    // Not supported
    console.log('processReply before reply');
    res.reply(
        {
          type: 'text',
          content: '本公众号不支持所收到信息类型。' + siteMsg
        }
      );
  }
  //});
};

