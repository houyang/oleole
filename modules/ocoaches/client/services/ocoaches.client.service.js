'use strict';

angular.module('ocoaches').factory('Ocoaches', ['$resource',
  function($resource) {
    return $resource('/api/ocoaches/:coachId', {coachId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('MyCoachProfile', ['$resource',
  function($resource) {
    return $resource('/api/ocoaches/me', {}, {
      update: {
        method: 'PUT'
      }
    });
  }
]);
