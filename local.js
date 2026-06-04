'use strict';

var directTransport = require('nodemailer-direct-transport');

module.exports = {
    port:3000,
    facebook: {
        clientID: '871913526157822',
        clientSecret: '77ad8b942cff350b47543fa63f2ff214',
        callbackURL: '/api/auth/facebook/callback'
    },
    twitter: {
        clientID: 'PoaxbRPTcLYh9J141JPw6enMj',
        clientSecret: '2CKjWIJ3vEItPwfxmydUG38LzGhN4HCjOqng2YsGDV8eyATwp9',
        callbackURL: '/api/auth/twitter/callback'
    },
    google: {
        clientID: '24471512141-j08s2ekckag2if6a3736g34dqknfjkss.apps.googleusercontent.com',
        clientSecret: 'EBAB4XU-F_rPq5IGan4aNK4J',
        callbackURL: '/api/auth/google/callback'
    },
    linkedin: {
        clientID: 'APP_ID',
        clientSecret: 'APP_SECRET',
        callbackURL: '/api/auth/linkedin/callback'
    },
    github: {
        clientID: 'dd873929273c6c407bde',
        clientSecret: '95a41769e3022fff76cfd14d146f8ccb94bb0fe3',
        callbackURL: '/api/auth/github/callback'
    },
    wechat: {
        clientID: process.env.WECHATID || 'wx770473d814c6c080',
        clientSecret:process.env.WECHAT_SECRET || '1f834ef34b9d5f6d3a54eb2d479fb07a',
        callbackURL: '/api/auth/wechat/callback'
    },
    qq: {
        clientID: process.env.QQID || 'APP_ID',
        clientSecret:process.env.QQ_SECRET || 'APP_SECRET',
        callbackURL: '/api/auth/qq/callback'
    },
    mailer: {
        from: 'bring2uo@gmail.com',
        options: {
            host: 'localhost',
            port: 1025,
            ignoreTLS: true
        }
    }
    /*mailer: {
        from: 'bring2uo@gmail.com',
        options: {
            auth: {
                user: 'zhiyuanzhe01_sshy@126.com',
                pass: 'sshy2510'
            },
            host: 'smtp.126.com',
            port: 25,
            secure: false,
            ignoreTLS: true
        }
    }*/
    /*mailer: {
         from: 'bring2uo@gmail.com',
         options: {
             auth: {
                 user: 'test@yicourse.com',
                 pass: 'Test4321'
             },
             host: 'mail.yicourse.com',
             port: 25,
             secure: false,
             ignoreTLS: true
         }
     }*/
    /*mailer: {
        from: 'bring2uo@gmail.com',
        options: {
            auth: {
                user: '2524894970@qq.com',
                pass: 'sshy2510'
            },
            host: 'smtp.qq.com',
            port: 25
        }
    }*/
};
