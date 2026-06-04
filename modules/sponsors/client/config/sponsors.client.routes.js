'use strict';

//Setting up route
angular.module('sponsors').config(['$stateProvider',
  function($stateProvider) {
   
    // Oteams state routing
    $stateProvider.
      state('sponsors', {
        abstract: true,
        url: '/sponsors',
        template: '<ui-view/>'
      }).
      state('sponsors.search', {
        url: '/search', 
        templateUrl: 'modules/sponsors/views/search-sponsors.client.view.html'
      }). 
      state('sponsors.create', { 
        url: '/create',
        data: {
          roles: ['manager', 'director', 'operator']
        },
        templateUrl: 'modules/sponsors/views/create-sponsors.client.view.html' 
      }).
      state('sponsors.mymanaged', { 
        url: '/managed/me',
        data: {
          roles: ['manager', 'director', 'operator']
        },
        templateUrl: 'modules/sponsors/views/managed-sponsors.client.view.html'
      }).   
      state('sponsors.managed', {
        url: '/managed/:userId',
        data: {
          roles: ['manager', 'director', 'operator']
        },
        templateUrl: 'modules/sponsors/views/managed-sponsors.client.view.html'
      }). 
      state('sponsors.edit', { 
        url: '/:sponsorId/edit',
        data: {
          roles: ['manager', 'director', 'operator']
        },
        templateUrl: 'modules/sponsors/views/edit-sponsors.client.view.html'
      }).
      state('sponsors.view', {
        url: '/:sponsorId',
        templateUrl: 'modules/sponsors/views/view-sponsors.client.view.html'
      });
  }
]);
