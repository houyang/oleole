'use strict';

angular.module('oreferees').factory('Oreferees', ['$resource',
  function($resource) {
    return $resource('/api/oreferees/:refereeId', {refereeId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('MyRefereeProfile', ['$resource',
  function($resource) {
    return $resource('/api/oreferees/me', {}, {
      update: {
        method: 'PUT'
      }
    });
  }
]);
