'use strict';

//Otmembers service used to communicate Otmembers REST endpoints
angular.module('otmembers').factory('Otmembers', ['$resource', function($resource) {
  return $resource('/api/otmembers/:otmemberId', { otmemberId: '@_id'
  }, {
    update: {
      method: 'PUT'
    }
  });
}])
.factory('OtmemberService', ['$http', '$resource', function($http, $resource) {
  return {
    findMembership: function(teamId) {
      return $http.get('/api/oteams/' + teamId + '/oplayers/me');
    },
    teamPlayers: $resource('/api/oteams/:teamId/oplayers', {}, {query: {method: 'GET', isArray: false}}),
    teamMates: $resource('/api/oteams/:teamId/teammates', {}, {query: {method: 'GET', isArray: false}}),
    affiliatedTeams: $resource('/api/oplayers/me/oteams', {}, {query: {method: 'GET', isArray: false}}),
    apply: function(teamId) {
      return $http.post('/api/oteams/' + teamId + '/oplayers/apply', {});
    },
    acceptApplication: function(otmemberId) {
      return $http.post('/api/otmembers/' + otmemberId + '/accept-application', {});
    },
    rejectApplication: function(otmemberId) {
      return $http.post('/api/otmembers/' + otmemberId + '/reject-application', {});
    },
    deactivate: function(otmemberId) {
      return $http.post('/api/otmembers/' + otmemberId + '/deactivate', {});
    },
    inviteUser: function(teamId, user) {
      return $http.post('/api/oteams/' + teamId + '/invite-user', {user: user});
    },
    inviteEmail: function(teamId, email) {
      return $http.post('/api/oteams/' + teamId + '/invite-email', {email: email});
    }
  };
}])
.factory('OtmemberConstants', function() {
  return {
    STATUS_ACTIVE: 'A',
    STATUS_DEACTIVE: 'D',
    STATUS_APPLIED: 'C',
    statusDisplay: {
      A: 'otmember_active',
      D: 'otmember_deactive',
      C: 'otmember_applied'
    }
  };
});
