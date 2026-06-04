'use strict';

//Setting up route
angular.module('photos').config(['$stateProvider',
	function($stateProvider) {
  // Photos state routing
  $stateProvider.
		state('photos', {
  abstract: true,
  url: '/photos',
  template: '<ui-view/>'
		}).			
		state('photos.list', {
  url: '',
  templateUrl: 'modules/photos/views/list-photos.client.view.html'
		}).
		state('photos.create', {
  url: '/create?type&id',
  data: {
          roles: ['user']
        },
  templateUrl: 'modules/photos/views/create-photo.client.view.html'
		}).
		state('photos.view', {
  url: '/:photoId',
  templateUrl: 'modules/photos/views/view-photo.client.view.html'
		}).
		state('photos.edit', {
  url: '/:photoId/edit',
  templateUrl: 'modules/photos/views/edit-photo.client.view.html'
		});
	}
]);