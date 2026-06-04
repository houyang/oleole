'use strict';

//Reviews service used to communicate Reviews REST endpoints
angular.module('reviews').factory('Reviews', ['$resource',
	function($resource) {
  return $resource('api/reviews/:reviewId', {reviewId: '@_id'
		}, {
  update: {
    method: 'PUT'
  },
  query: {isArray: false}
		});
	}
]).factory('ReviewService',['$resource',function($resource) {
  return {
    oreferee: $resource('api/oreferees/:refereeId/reviews',{},{query: {method: 'GET', isArray: false}}),
    oplayer: $resource('api/oplayers/:playId/reviews',{},{query: {method: 'GET', isArray: false}}),
    oclub: $resource('api/oclubs/:clubId/reviews',{},{query: {method: 'GET', isArray: false}}),
    oteam: $resource('api/oteams/:teamId/reviews',{},{query: {method: 'GET', isArray: false}}),
    otournament: $resource('api/otournaments/:tournamentId/reviews',{tournamentId: '@tournamentId'},{query: {method: 'GET', isArray: false}})
  };
}]);
