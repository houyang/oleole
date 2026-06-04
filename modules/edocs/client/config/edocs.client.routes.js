'use strict';

//Setting up route
angular.module('edocs').config(['$stateProvider',
	function($stateProvider) {
  // Messages state routing
  $stateProvider.
		state('edocs', {
  abstract: true,
  url: '/edocs',
  template: '<ui-view/>'
		}).
		state('edocs.list', {
  url: '',
  templateUrl: 'modules/edocs/views/list-docs.client.view.html'
		}).
		state('edocs.listnews', {
  url: '/news',
  templateUrl: 'modules/edocs/views/list-news.client.view.html'
		}).
		state('edocs.listdocs', {
  url: '/docs',
  templateUrl: 'modules/edocs/views/list-docs.client.view.html'
		}).
		state('edocs.liststories', {
  url: '/stories',
  templateUrl: 'modules/edocs/views/list-stories.client.view.html'
		}).
		state('edocs.view', {
  url: '/:edocId/view',
  templateUrl: 'modules/edocs/views/view-edoc.client.view.html'
		}).   
    state('edocs.edit', {
      url: '/:edocId/edit',
      data: {
        roles: ['manager', 'director', 'operator']
      },
      templateUrl: 'modules/edocs/views/edit-edoc.client.view.html'
    }).         
    state('edocs.create', {
      url: '/create?publisherType&id',
      data: {
        roles: ['manager', 'director', 'operator']
      },
      templateUrl: 'modules/edocs/views/create-edoc.client.view.html'
    }).         
    state('edocs.preview', {
      url: '/:edocId/preview?confirmDelete',
      templateUrl: 'modules/edocs/views/preview-edoc.client.view.html'
    });
}
]);
 