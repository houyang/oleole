'use strict';

//Messages service used to communicate Messages REST endpoints
angular.module('messages').factory('Threads', ['$resource', '$http',
	function($resource, $http) {
  var Threads = $resource('api/threads/:threadId', {threadId: '@_id'
		}, {
  update: {
    method: 'PUT'
  },
  query: {method: 'GET', isArray: false}
		});

  Threads.addMessageToThread = function(thread, message) {
    return $http.post('/api/threads/' + thread._id + '/messages', message);
  };

  Threads.countUnread = function() {
    return $http.get('/api/threads/unread-count')
                .then(function(response) {
                  return response.data.total;
                });
  };

  return Threads;
	}
]).factory('Messages', ['$http',
    function($http) {
      var Messages = {};
      Messages.loadByThread = function(thread, page) {
        return $http.get('/api/threads/' + thread._id + '/messages?page=' + page);
      };
      return Messages;
    }
]);
