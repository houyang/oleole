'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    _ = require('lodash'),
    path = require('path'),
    User = mongoose.model('User'),
    Edoc = mongoose.model('Edoc'),
    path = require('path'),
    Promise = require('promise'),
    fs = require('fs'),
    utils = require(path.resolve('./modules/core/server/controllers/utils')),
    middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
    nameGenerator = require('../services/name-generator'),
    config = require(path.resolve('./config/config')),
    mkdirp = require('mkdirp'),
    mime = require('mime'),
    gm = require('gm'),
    uuid = require('node-uuid');

var sizes = {
  small: {
    width: 100,
    height: 100
  },
  medium: {
    width: 300,
    height: 300
  },
  large: {
    width: 600,
    height: 600
  }
};

/**
 * Create a Photo
 */

exports.upload = [
  middlewares.authentication,
  middlewares.requiredFields(['type']),
  function(req, res, next) {

    if (!req.body.id && req.body.type !== 'user') {
      return res.status(400).send({
        message: 'Param id is missing'
      });
    }

    if (req.body.id && !utils.validateObjectId(req.body.id)) {
      return res.status(404).sendMessage('not_found');
    }

    var loadMiddleware;

    switch(req.body.type)
    {
      case 'oclub':
        loadMiddleware = require(path.resolve('./modules/oclubs/server/controllers/oclubs.server.controller')).oclubByID;
        break;
      case 'oteam':
        loadMiddleware = require(path.resolve('./modules/oteams/server/controllers/oteams.server.controller')).oteamByID;
        break;
      case 'ofield':
        loadMiddleware = require(path.resolve('./modules/ofields/server/controllers/ofields.server.controller')).ofieldByID;
        break;
      case 'otournament':
        loadMiddleware = require(path.resolve('./modules/otournaments/server/controllers/otournaments.server.controller')).tournamentByID;
        break;
      case 'ogames':
        loadMiddleware = require(path.resolve('./modules/ogames/server/controllers/ogames.server.controller')).ogameByID;
        break;
      case 'edoc':
        loadMiddleware = require(path.resolve('./modules/edocs/server/controllers/edocs.server.controller')).edocById;
        break;
      case 'user':
        return next();
      default:
        return res.status(400).send({
          message: 'Invalid type!'
        });
    }

    loadMiddleware(req, res, next, req.body.id);
  },
  function(req, res, next) {
    var policies;

    switch(req.body.type)
    {
      case 'oclub':
        policies = require(path.resolve('./modules/oclubs/server/policies/oclubs.server.policy'));
        break;
      case 'oteam':
        policies = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy'));
        break;
      case 'ofield':
        policies = require(path.resolve('./modules/ofields/server/policies/ofields.server.policy'));
        break;
      case 'otournament':
        policies = require(path.resolve('./modules/otournaments/server/policies/otournaments.server.policy'));
        break;
      case 'ogames':
        policies = require(path.resolve('./modules/ogames/server/policies/ogames.server.policy'));
        break;
      case 'edoc':
        policies = require(path.resolve('./modules/edocs/server/policies/edocs.server.policy'));
        break;
      case 'user':
        return next();
      default:
        return res.status(400).send({
          message: 'Invalid type!'
        });
    }

    var result = policies.isGranted(req);

    var handleBoolean = function(result) {
      if (!result) {
        return res.status(403).sendMessage('forbidden');
      }
      next();
    };

    if (typeof result === 'boolean') {
      handleBoolean(result);
    } else if (typeof result.then === 'function') {
      // Result is a promise
      result.then(function(bool) {
        handleBoolean(bool);
      }, next);
    }
  },
  function(req, res, next) {
    var today = new Date();
    var imgPath = req.body.type + '/' +
      today.getFullYear() + '/' +
      (today.getMonth() + 1) + '/' +
      today.getDate();
    var imgDir = path.resolve(config.imageUpload.rootDirectory + '/' + imgPath);

    var createImageDir = function() {
      return new Promise(function(resolve, reject) {
        mkdirp(imgDir, function(err) {
          if (err) return reject(err);

          resolve();
        });
      });
    };

    var resize = function(size, document, name) {
      return new Promise(function(resolve, reject) {
        gm(path.resolve(req.files.file.path))
          .resize(sizes[size].width, sizes[size].height)
          .noProfile()
          .write(path.resolve(imgDir + '/' + name), function(err) {
            if (err) return reject(reject);
            resolve();
          });
      });
    };

    createImageDir()
      .then(function() {

        var document = req[req.body.type], extension = mime.extension(req.files.file.mimetype), savePromise;
        extension = '.' + extension;
        if (config.imageUpload.manipulate) {
          ['medium', 'small', 'large'].forEach(function(size) {
            var name = nameGenerator.generate(req.body.type, document, size, extension);
            document.imagePath[size] = config.imageUpload.rootUrl + '/' + imgPath + '/' + name;
            if (size === 'medium') {
              // We must return response after medium size image is generated first
              savePromise = resize(size, document, name);
              return;
            }
            resize(size, document, name);
          });
        } else {
          var name = nameGenerator.generate(req.body.type, document, 'medium', extension);
          document.imagePath.medium = config.imageUpload.rootUrl + '/' + imgPath + '/' + name;
          document.imagePath.small = document.imagePath.medium;
          document.imagePath.large = document.imagePath.medium;
          fs.createReadStream(path.resolve(req.files.file.path))
            .pipe(fs.createWriteStream(path.join(imgDir, name)));
          savePromise = Promise.resolve();
        }

        return Promise.all([document.save(), savePromise]);

      })
      .then(function(result) {
        var document = result[0];
        res.status(200).send({message: req.translate('image_upload_success'), path: document.imagePath});
      }).catch(next);
  }
];
