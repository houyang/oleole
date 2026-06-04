'use strict';

var path = require('path'),
    middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
    logger = require(path.resolve('./config/lib/bunyan-logger'));

var levels = ['fatal', 'error', 'warn', 'info', 'debug', 'trace'];

exports.create = [
    function(req, res) {
      for (var i = 0; i < req.body.length; i++) {
        var log = req.body[i];
        if (levels.indexOf(log.level) === -1) {
          return res.status(400).send({message: 'invalid log level'});
        }
        logger[log.level](log.message);
      }
      return res.status(201).send({message: 'logs_created'});
    }
];
