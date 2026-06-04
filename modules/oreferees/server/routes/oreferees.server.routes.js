'use strict';

/**
 * Module dependencies.
 */
var oreferees = require('../controllers/oreferees.server.controller'),
  policy = require('../policies/oreferees.server.policy');

module.exports = function(app) { 
 
  app.route('/api/oreferees')
    .get(oreferees.search);

  app.use('/api/oreferees/me', oreferees.myReferee);
  app.get('/api/users/:userId/oreferee', oreferees.refereebyUserId);
  
  app.route('/api/oreferees/me')
    .get(oreferees.read)
    .put(policy.isAllowed, oreferees.update);

  app.route('/api/oreferees/:refereeId')
    .get(oreferees.read)
    .put(policy.isAllowed, oreferees.update);

  oreferees.findById.forEach(function(middleware) {
    app.param('refereeId', middleware);
  });

};
