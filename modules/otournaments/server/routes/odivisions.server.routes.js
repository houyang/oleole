'use strict';

/**
 * Module dependencies.
 */
var odivisions = require('../controllers/odivisions.server.controller'),
  otournaments = require('../controllers/otournaments.server.controller'),
  tournamentPolicy = require('../policies/otournaments.server.policy'),
  divisionPolicy = require('../policies/odivisions.server.policy');

module.exports = function(app) {
  app.route('/api/otournaments/:tournamentId/odivisions')
    .get(odivisions.searchByTournament)
    .post(tournamentPolicy.isAllowed, odivisions.create);

  app.route('/api/odivisions/:divisionId')
    .get(odivisions.read)
    .put(divisionPolicy.isAllowed, odivisions.update)
    .delete(divisionPolicy.isAllowed, odivisions.delete);

  odivisions.findById.forEach(function(middleware) {
    app.param('divisionId', middleware);
  });

  // find division of a tournament
  // and check if tournament exists
  // if not exists remove division and return 404 response
  app.param('divisionId', otournaments.findByDivision);
};
