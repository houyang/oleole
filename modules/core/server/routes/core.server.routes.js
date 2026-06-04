'use strict';
var express = require('express'),
    subdomain = require('express-subdomain');

module.exports = function(app) {
  // Root routing
  var path = require('path');
  var core = require('../controllers/core.server.controller');
  var statistics = require('../controllers/statistics.server.controller');
  var barcode = require('../controllers/barcode.server.controller');
  var errors = require('../controllers/errors.server.controller.js');
  var logs = require('../controllers/logs.server.controller.js');

  var tournamentController = require(path.resolve('./modules/otournaments/server/controllers/otournaments.server.controller'));
  var teamController = require(path.resolve('./modules/oteams/server/controllers/oteams.server.controller'));
  var clubController = require(path.resolve('./modules/oclubs/server/controllers/oclubs.server.controller'));

  app.route('/api/statistics')
      .get(statistics.statistics);

  app.route('/api/barcode')
      .get(barcode.genBarCode);

  // Define error pages
  app.route('/server-error').get(core.renderServerError);
  app.route('/not-found').get(core.renderNotFound);

  app.route('/api/logs').post(logs.create);

  //tenant routes
  app.route('/tournaments/:tournamentCode').get(core.renderTournament);

  app.param('tournamentCode', tournamentController.tournamentByCode);

  app.route('/teams/:teamCode').get(core.renderTeam);

  app.param('teamCode', teamController.oteamByCode);

  app.route('/clubs/:clubCode').get(core.renderClub);

  app.param('clubCode', clubController.oclubByCode);

  //app.route('/:countryCode/:stateCode/:tournamentTitle');

  // API error handling
  app.use('/api', errors.apiErrors);

  // Assume 'not found' in the error msgs is a 404. this is somewhat silly, but valid, you can do whatever you like, set properties, use instanceof etc.
  app.use(errors.redirectToServerError);
};
