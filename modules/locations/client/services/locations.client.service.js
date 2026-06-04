'use strict';

//Locations service used to communicate Locations REST endpoints
angular.module('locations').factory('Locations', ['$resource',
	function($resource) {
  return $resource('api/locations/:locationId', {locationId: '@_id'
		}, {
  update: {
    method: 'PUT'
  }
		});
	}
]).service('LocationService',
	function($http) {
  this.stateListOfCountry = function(countryCode) {
    return $http.get('/api/locations/' + countryCode + '/states')
                .then(function(response) {
                  return response.data;
                });
  };

  this.cityListOfCountry = function(stateId) {
    return $http.get('/api/locations/' + stateId + '/cities',{})
                .then(function(response) {
                  return response.data;
                });
  };

  this.districtListOfCountry = function(cityOrStateId) {
    return $http.get('/api/locations/' + cityOrStateId + '/districts',{})
                .then(function(response) {
                  return response.data;
                });
  };

	}
);
