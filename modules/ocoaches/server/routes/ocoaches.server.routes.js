'use strict';

/**
 * Module dependencies.
 */
var ocoaches = require('../controllers/ocoaches.server.controller'),
  policy = require('../policies/ocoaches.server.policy');

module.exports = function(app) { 
 
  app.route('/api/ocoaches')
    .get(ocoaches.search);

  app.use('/api/ocoaches/me', ocoaches.myCoach);
  
  app.route('/api/ocoaches/me')
    .get(ocoaches.read)
    .put(policy.isAllowed, ocoaches.update);

  app.route('/api/ocoaches/:coachId')
    .get(ocoaches.read)
    .put(policy.isAllowed, ocoaches.update);

  ocoaches.findById.forEach(function(middleware) {
    app.param('coachId', middleware);
  });

};
