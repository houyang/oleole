'use strict';

//Setting up route
angular.module('ofields').config(['$stateProvider',
  function($stateProvider) {
   
    // Oteams state routing
    $stateProvider.
      state('ofields', {
        abstract: true,
        url: '/ofields',
        template: '<ui-view/>'
      }).
      state('ofields.search', {
        url: '/',
        templateUrl: 'modules/ofields/views/search-ofields.client.view.html'
      }). 
      state('ofields.create', { 
        url: '/create',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/ofields/views/create-ofield.client.view.html',
        authenticate: true
      }).
      state('ofields.mymanaged', { 
        url: '/managed/me',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/ofields/views/managed-ofield.client.view.html'
      }).  
      state('ofields.managed', {
        url: '/managed/:userId',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/ofields/views/managed-ofields.client.view.html'
      }). 
      state('ofields.edit', { 
        url: '/:fieldId/edit',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/ofields/views/edit-ofield.client.view.html'
      }).
      state('ofields.view', {
        url: '/:fieldId',
        templateUrl: 'modules/ofields/views/view-ofield.client.view.html'
      }).
      state('noofield', {
        url: '/noofield',
        templateUrl: 'modules/ofields/views/no-ofield-exists.client.html'
      });
  }
]);
