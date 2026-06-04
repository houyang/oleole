'use strict';

var path = require('path'),
    config = require(path.resolve('./config/config')),
    express = require('express');

module.exports = function(app) {
  var edocs = require('../controllers/edocs.server.controller');

  var policy = require('../policies/edocs.server.policy');
 
  app.route('/api/edocs/:edocId') 
      .get(edocs.read)
      .put(policy.isAllowed, edocs.update)
      .delete(policy.isAllowed,edocs.delete);

  // Photos Routes
  app.route('/api/files/upload')
      .post(edocs.fileUpload);

  app.use(config.fileUpload.rootUrl, express.static(path.resolve(config.fileUpload.rootDirectory)));
  
  
  // Edocs Routes
  app.route('/api/edocs')
  .post(edocs.create)
  .get(edocs.search);
  app.route('/api/edocs/listnews')
  .get(edocs.listNews) ;
  app.route('/api/edocs/listdocs')
  .get(edocs.listDocs) ;
  app.route('/api/edocs/liststories')
  .get(edocs.listStories) ;
   

  app.route('/api/oclubs/:clubId/edocs')
  .get(edocs.listDocsOfClub) ;
  app.route('/api/oteams/:teamId/edocs')
  .get(edocs.listDocsOfTeam) ;
  app.route('/api/otournaments/:tournamentId/edocs')
  .get(edocs.listDocsOfTournament) ;
  app.route('/api/otournaments/:tournamentId/managededocs')
  .get(edocs.managedDocsOfTournament) ; 
  
  app.route('/api/edocs/recentstories')
  .get(edocs.recentStories) ;
  app.route('/api/edocs/recentdocs')
  .get(edocs.recentDocs) ;
  app.route('/api/edocs/recentnews')
  .get(edocs.recentNews) ;
  app.route('/api/edocs/count')
      .get(edocs.count);

  //app.route('/api/edocs/:edocId')
  //.get(edocs.read);

  // Finish by binding the Edoc middleware
  app.param('edocId', edocs.edocById);
};
