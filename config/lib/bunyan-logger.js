'use strict';

var streams,
    path = require('path'),
    mainFile = path.basename(require.main.filename),
    loggerName;

switch (mainFile)
{
  case 'server.js':
    loggerName = 'user-app';
    break;
  case 'admin-server.js':
    loggerName = 'admin-app';
    break;
  case 'batch-jobs.js':
    loggerName = 'batch-jobs';
    break;
  default:
    loggerName = 'logs';
}

if (process.env.NODE_ENV === 'production') {
  streams = [{path: 'data/logs/' + loggerName + '.log'}];
} else if (process.env.NODE_ENV === 'test') {
  streams = [{
    path: 'data/logs/' + loggerName + '.log'
  }, {
    stream: process.stdout
  }];
} else {
  // Development
  streams = [{stream: process.stdout}];
}

module.exports = require('bunyan').createLogger({
  name: loggerName,
  streams: streams
});
