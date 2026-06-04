'use strict';

//Edocs service used to communicate Edocs REST endpoints
angular.module('edocs').factory('Edocs', ['$resource',
	function($resource) {

  var transformRequest = function(data) { 
    if (data.tags) {
      data.tags.forEach(function(tag, i) {
        data.tags[i] = tag.text;
      });
    }
    return JSON.stringify(data);
  };

  var transformResponse = function(data) {
    data = JSON.parse(data);
    if (data.tags) {
      data.tags.forEach(function(tag, i) {
        data.tags[i] = {text: tag};
      });
    }
    return data;
  };

  return $resource('api/edocs/:edocId', {edocId: '@_id'
		}, {
  update: {
    method: 'PUT',
    transformRequest: transformRequest,
    transformResponse: transformResponse
  },
  save: {
    method: 'POST',
    transformRequest: transformRequest,
    transformResponse: transformResponse
  },
  remove: {
    method: 'DELETE'
  },
  query: {method: 'GET', isArray: false}

		});
	}
]).factory('EdocService', ['$resource', '$http',
  function ($resource, $http) {
    return {
      ByTeam: $resource('/api/oteams/:teamId/edocs', {teamId: '@teamId'}),
      ByClub: $resource('/api/oclubs/:clubId/edocs', {clubId: 'clubId'}),
      ByTournament: $resource('/api/otournaments/:tournamentId/edocs', {tournamentId: 'tournamentId'}),
      ManagedByTournament: $resource('/api/otournaments/:tournamentId/managededocs', {tournamentId: 'tournamentId'})
      
    };
  }

]);
