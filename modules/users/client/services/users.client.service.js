'use strict';

// Users service used for communicating with the users REST endpoint
angular.module('users').factory('Users', ['$resource',
	function($resource) {
  return $resource('api/users/:userId', {userId: '@_id'}, {
    update: {
      method: 'PUT'
    },
    query: {method: 'GET', isArray: false}
  });
	}
]).factory('UserService',['$resource', function($resource) {
  return {
    me: $resource('api/users/me',{userId: '@_id'
    }
    )
  };
	}
]);
