'use strict';

//Setting up route
angular.module('catalogs').config(['$stateProvider',
	function($stateProvider) {
  // Catalogs state routing
  $stateProvider.
		state('catalogs', {
  abstract: true,
  url: '/catalogs',
  template: '<ui-view/>'
		}).
		state('catalogs.list', {
  url: '',
  templateUrl: 'modules/catalogs/views/list-catalogs.client.view.html'
		}).
		state('catalogs.create', {
  url: '/create',
  templateUrl: 'modules/catalogs/views/create-catalog.client.view.html'
		}).
		state('catalogs.view', {
  url: '/:catalogId',
  templateUrl: 'modules/catalogs/views/view-catalog.client.view.html'
		}).
		state('catalogs.edit', {
  url: '/:catalogId/edit',
  templateUrl: 'modules/catalogs/views/edit-catalog.client.view.html'
		});
	}
]);
