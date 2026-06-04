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
var app = express.initAdminApp(db);

var server = http.createServer(app);

// Configure Socket.io and loads WebSocket server
require('./config/lib/socket.io')(server, db);

// Start the app by listening on <port>
server.listen(config.adminPort);

console.log('MEAN.JS application started on port ' + config.adminPort);


