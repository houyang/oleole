'use strict';

module.exports = {
  db: {
    uri: 'mongodb://localhost/ole-dev',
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
    clientID: process.env.WECHATID,
    clientSecret: process.env.WECHAT_SECRET || 'APP_SECRET',
    callbackURL: 'http://www.oleole.org/api/auth/wechat/callback',
    appid: 'id...',
    encodingAESKey: 'APP_SECRET',
    ip: '60.216.x.x',
    token: 'token'
  },
  qq: {
    clientID: process.env.QQID || '101223915',
    clientSecret: process.env.QQ_SECRET || 'APP_SECRET',
    callbackURL: 'http://www.oleole.org/api/auth/qq/callback'
  },
  mailer: {
    from: process.env.MAILER_FROM || 'donotreply@ole.org',
    options: {
      host: 'localhost',
      port: 25
    }
  }
};
