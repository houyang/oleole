'use strict';

/**
 * Module dependencies.
 */
var config = require('../config'),
    mongoose = require('mongoose'),
    chalk = require('chalk'),
    path = require('path');

mongoose.Promise = require('promise');
// Bootstrap db connection
var db = mongoose.connect(config.db.uri, config.db.options, function(err) {
  if (err) {
    console.error(chalk.red('Could not connect to MongoDB!'));
    console.log(chalk.red(err));
    return;
  }

  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
    // Enable logger (morgan)
    mongoose.set('debug', config.mongooseDebug);
  }
});
mongoose.connection.on('error', function(err) {
  console.error(chalk.red('MongoDB connection error: ' + err));
  process.exit(-1);
}
);

// Initialize the mongoose models
config.files.server.models.forEach(function(modelPath) {
  require(path.resolve(modelPath));
});

module.exports = db;
