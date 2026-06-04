'use strict';

angular.module('oteams').factory('Oteams', ['$resource',
  function ($resource) {
    return $resource('/api/oteams/:teamId', {teamId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('OteamService', ['$resource', '$http',
  function ($resource, $http) {
    return {
      ByCoach: $resource('/api/users/:coachUserId/coachedTeams', {coachUserId: '@coachUserId'}),
      ByManager: $resource('/api/users/:managerUserId/managedTeams', {managerUserId: '@managerUserId'}),
      ByClub: $resource('/api/oclubs/:clubId/oteams', {clubId: 'clubId'}, {
        update: {
          method: 'PUT'
        },
        query: {method: 'GET', isArray: false}}),
      ByTournament: $resource('/api/oturnaments/:tournamentId/oteams', {tournamentId: 'tournamentId'})
    };
  }
]);