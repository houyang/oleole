'use strict';

/**
 * Module dependencies.
 */
var config = require('./config/config'),
    db = require('./config/lib/mongoose'),
    path = require('path'),
    program = require('commander'),
    domain = require('domain'),
    Promise = require('promise'),
  User = db.model('User'),
    logger = require('./config/lib/bunyan-logger');
  
  
  