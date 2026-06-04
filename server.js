'use strict';

/**
 * Module dependencies.
 */
var config = require('./config/config'),
    db = require('./config/lib/mongoose'),
    express = require('./config/lib/express'),
    logger = require('./config/lib/bunyan-logger'),
    http = require('http');

// Initialize express
var app = express.initUserApp(db);

var server = http.createServer(app);

// Start the app by listening on <port>
server.listen(config.port);

console.log('MEAN.JS application started on port ' + config.port);

