'use strict';

//Photos service used to communicate Photos REST endpoints
angular.module('photos').factory('Photos', ['$resource',
	function($resource) {
  return $resource('api/photos/:photoId', {photoId: '@_id'
		}, {
  update: {
    method: 'PUT'
  }
		});
	}
])
.service('PhotographerService', function($http) {

  this.sendPhoto = function(photodata) {
    $http({
      method: 'POST',
      url: '/photos/create',
      data: photodata,
      headers: {'Content-Type': 'application/json'}
    }).error(function(data, status, headers, config) {
//Alert('AJAX POST failed!');
    }).success(function(data, status, headers, config) {
      //  Alert('OK');
    });
  };

});

