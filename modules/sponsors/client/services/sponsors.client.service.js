'use strict';

angular.module('sponsors').factory('Sponsors', ['$resource',
  function($resource) {
    return $resource('/api/sponsors/:sponsorId', {sponsorId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('SponsorService', ['$resource', '$http',
  function ($resource, $http) {
    return { 
      ByOwner: $resource('/api/users/:userId/sponsors', {userId: '@userId'})
    };
  }

]);
