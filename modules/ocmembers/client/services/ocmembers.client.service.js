'use strict';

//Ocmembers service used to communicate Ocmembers REST endpoints
angular.module('ocmembers').factory('Ocmembers', ['$resource', function($resource) {
  return $resource('/api/ocmembers/:ocmemberId', { ocmemberId: '@_id'
  }, {
    update: {
      method: 'PUT'
    }
  });
}])
.factory('OcmemberService', ['$http', '$resource', function($http, $resource) {
  return {
    findMembership: function(clubId) {
      return $http.get('/api/oclubs/' + clubId + '/oplayers/me');
    },
    clubPlayers: $resource('/api/oclubs/:clubId/oplayers', {}, {query: {method: 'GET', isArray: false}}),
    affiliatedClubs: $resource('/api/oplayers/me/oclubs', {}, {query: {method: 'GET', isArray: false}}),
    apply: function(clubId) {
      return $http.post('/api/oclubs/' + clubId + '/oplayers/apply', {});
    },
    acceptApplication: function(ocmemberId) {
      return $http.post('/api/ocmembers/' + ocmemberId + '/accept-application', {});
    },
    rejectApplication: function(ocmemberId) {
      return $http.post('/api/ocmembers/' + ocmemberId + '/reject-application', {});
    },
    deactivate: function(ocmemberId) {
      return $http.post('/api/ocmembers/' + ocmemberId + '/deactivate', {});
    },
    inviteUser: function(clubId, user) {
      return $http.post('/api/oclubs/' + clubId + '/invite-user', {user: user});
    },
    inviteEmail: function(clubId, email) {
      return $http.post('/api/oclubs/' + clubId + '/invite-email', {email: email});
    }
  };
}])
.factory('OcmemberConstants', function() {
  return {
    STATUS_ACTIVE: 'A',
    STATUS_DEACTIVE: 'D',
    STATUS_APPLIED: 'C',
    statusDisplay: {
      A: 'ocmember_active',
      D: 'ocmember_deactive',
      C: 'ocmember_applied'
    }
  };
});
