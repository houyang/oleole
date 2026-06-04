'use strict';

module.exports = {
  db: {
    uri: process.env.MONGOHQ_URL || process.env.MONGOLAB_URI || 'mongodb://' + (process.env.DB_1_PORT_27017_TCP_ADDR || 'localhost') + '/oleole-prod',
    options: {
      user: '',
      pass: ''
    }
  },
  facebook: {
    clientID: process.env.FACEBOOK_ID || 'APP_ID',
    clientSecret: process.env.FACEBOOK_SECRET || 'APP_SECRET',
    callbackURL: '/api/auth/facebook/callback'
  },
  twitter: {
    clientID: process.env.TWITTER_KEY || 'CONSUMER_KEY',
    clientSecret: process.env.TWITTER_SECRET || 'CONSUMER_SECRET',
    callbackURL: '/api/auth/twitter/callback'
  },
  google: {
    clientID: process.env.GOOGLE_ID || 'APP_ID',
    clientSecret: process.env.GOOGLE_SECRET || 'APP_SECRET',
    callbackURL: '/api/auth/google/callback'
  },
  linkedin: {
    clientID: process.env.LINKEDIN_ID || 'APP_ID',
    clientSecret: process.env.LINKEDIN_SECRET || 'APP_SECRET',
    callbackURL: '/api/auth/linkedin/callback'
  },
  github: {
    clientID: process.env.GITHUB_ID || 'APP_ID',
    clientSecret: process.env.GITHUB_SECRET || 'APP_SECRET',
    callbackURL: '/api/auth/github/callback'
  },
  wechat: {
    clientID: process.env.WECHATID || 'id...',
    clientSecret: process.env.WECHAT_SECRET || 'APP_SECRET',
    callbackURL: 'http://www.oleole.org/api/auth/wechat/callback',
    appid: 'id...',
    encodingAESKey: '',
    ip: '60.x.x.x',
    token: 'token...'
  },
  qq: {
    clientID: process.env.QQID || 'id...',
    clientSecret: process.env.QQ_SECRET || 'APP_SECRET',
    callbackURL: 'http://www.oleole.org/api/auth/qq/callback'
  },
  renre: {
    clientID: process.env.RENREN_ID || 'id...',
    clientSecret: process.env.RENREN_SECRET || 'APP_SECRET'

  },
  baidu: {
    clientID: process.env.BAIDU_ID || 'id...',
    clientSecret: process.env.BAIDU_SECRET || 'APP_SECRET'
  },
  mailer: {
    from: process.env.MAILER_FROM || 'donotreply@oleole.org',
    options: {
          auth: {
            user: process.env.MAILER_EMAIL_ID || 'donotreply@mail.oleole.org',
            pass: process.env.MAILER_PASSWORD || 'APP_SECRET'
          },
          host: 'mail.oleole.org',
          port: 25,
          secure: false,
          ignoreTLS: true
        }
  }
};
