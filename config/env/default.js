'use strict';

module.exports = {
  app: {
    title: 'Ole! ole! 我擂！我乐！',
    site: 'http://www.oleole.org',
    description: 'soccer tournament，team and club 足球赛, 球队和俱乐部',
    keywords: 'soccer tournament，team and club 足球赛, 球队和俱乐部',
    emailServer: 'mail.oleole.org',
    emailAgentAcountName: 'sendEmailAccount',
    emailAgentAcountPwd: 'sendEmailPwd',
    smsUrlTemplate: 'https://testsite/sendsms?Uid=sitename&Key=pwd&smsMob=cellphoneNumber&smsText=textcontent',
    googleAnalyticsTrackingID: process.env.GOOGLE_ANALYTICS_TRACKING_ID || 'GOOGLE_ANALYTICS_TRACKING_ID'
  },
  port: process.env.PORT || 3000,
  adminPort: process.env.ADMINPORT || 3001,
  mongooseDebug: false,
  templateEngine: 'swig',
  sessionSecret: 'oleole',
  sessionCollection: 'olsessions',
  maxRecommendedItems: 10,
  siteJobIntervalSeconds: 600,
  imageUpload: {
    manipulate: false,
    rootDirectory: './uploads',
    rootUrl: '/photos'
  },
  fileUpload: {
    manipulate: false,
    rootDirectory: './uploads/files',
    rootUrl: '/uploads/files'
  },
  mailer: {
    from: 'testsenderoleole@testoleole.com',
    options: require('nodemailer-stub-transport')()
  },
  // 16 character secret used for generating secret invitation token for each team
  invitationTokenSecret: 'abcdefghijklmnop'
};
