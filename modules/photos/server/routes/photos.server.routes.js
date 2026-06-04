'use strict';

var path = require('path'),
    config = require(path.resolve('./config/config')),
    express = require('express');

module.exports = function(app) {

  var photos = require('../controllers/photos.server.controller');

  // Photos Routes
  app.route('/api/photos/upload')
      .post(photos.upload);

  app.use(config.imageUpload.rootUrl, express.static(path.resolve(config.imageUpload.rootDirectory)));
};
