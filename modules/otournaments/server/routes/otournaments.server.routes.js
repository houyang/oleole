'use strict';

/**
 * Module dependencies.
 */
var otournaments = require('../controllers/otournaments.server.controller'),
  tournamentPolicy = require('../policies/otournaments.server.policy');

module.exports = function(app) {
  app.route('/api/otournaments')
    .get(otournaments.search)
    .post(otournaments.create);

  app.route('/api/otournaments/:tournamentId')
    .get(otournaments.read)
    .put(tournamentPolicy.isAllowed, otournaments.update)
    .delete(tournamentPolicy.isAllowed, otournaments.delete);

  app.route('/api/users/me/directed-tournaments')
    .get(otournaments.directedTournaments);

  //app.route('/tournament').get(otournaments.renderTournamentPage);

  otournaments.findById.forEach(function(middleware) {
    app.param('tournamentId', middleware);
  });
};
