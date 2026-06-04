'use strict';

angular.module('oplayers').factory('Oplayers', ['$resource',
  function($resource) {
    return $resource('/api/oplayers/:playerId', {playerId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('MyPlayerProfile', ['$resource',
  function($resource) {
    return $resource('/api/oplayers/me', {}, {
      update: {
        method: 'PUT'
      }
    });
  }
]).service('PlayerConstants', function() {
  this.gamePositions = {
    G: 'Goalkeeper',
    LB: 'Left Back',
    RB: 'Right Back',
    CD: 'Center Defender',
    ST: 'Striker',
    SW: 'Sweeper',
    LM: 'Left Midfielder',
    RM: 'Right Midfielder',
    CM: 'Central Midfielder',
    HM: 'Holding Midfielder',
    AM: 'Attacking Midfielder',
    LF: 'Left Forward',
    RF: 'Right Forward',
    CS: 'Central Striker'
  };
  this.playerPositions = {
    G: 'Goalkeeper',
    D: 'Defender',
    M: 'Midfielder',
    F: 'Forward'
  };
})
.factory('OPlayerService', ['$resource', '$http',
  function ($resource, $http) {
    return {
      ByUser: $resource('/api/users/:playerUserId/oplayer', {playerUserId: '@playerUserId'}, {query: {method: 'GET', isArray: false}}),
      ByPlayer: $resource('oplayers/:playerId', {playerId: '@playerId'}) 
    };
  }
]);
