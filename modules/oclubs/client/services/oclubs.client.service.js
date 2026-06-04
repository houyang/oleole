'use strict';

angular.module('oclubs').factory('Oclubs', ['$resource',
  function($resource) {
    return $resource('/api/oclubs/:clubId', {clubId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('OclubService', ['$resource', '$http',
  function ($resource, $http) {
    return {
      ByCoach: $resource('/api/users/:coachUserId/coached-clubs', {coachUserId: '@coachUserId'}),
      ByPlayer: $resource('/api/users/:playerUserId/played-clubs', {playerUserId: '@playerUserId'}),
      ByManager: $resource('/api/users/:managerUserId/managed-clubs', {coachUserId: '@managerUserId'})
    };
  }

]);
