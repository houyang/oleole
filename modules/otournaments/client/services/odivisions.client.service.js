'use strict';

angular.module('otournaments').factory('Odivisions', ['$resource',
  function ($resource) {
    return $resource('/api/odivisions/:divisionId', {divisionId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('TournamentDivisions', ['$resource',
  function ($resource) {
    return $resource('/api/otournaments/:tournamentId/odivisions', {tournamentId: '@_id'}, {
      query: {method: 'GET', isArray: false},
      all: {method: 'GET', isArray: true}
    });
  }
]);
