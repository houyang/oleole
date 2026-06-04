'use strict';

//Setting up route
angular.module('locations').config(['$stateProvider',
    function($stateProvider) {
      // Locations state routing
      $stateProvider.
        state('locations', {
          abstract: true,
          url: '/locations',
          template: '<ui-view/>'
        }).
        state('locations.list', {
          url: '',
          templateUrl: 'modules/locations/views/list-news.client.view.html'
        }).
        state('locations.news', {
          url: '/news',
          templateUrl: 'modules/locations/views/list-news.client.view.html'
        }).
        state('locations.createLocation', {
          url: '/create',
          data: {
            roles: ['user']
          },
          templateUrl: 'modules/locations/views/create-location.client.view.html'
        }).
        state('locations.editLocation', {
          url: '/:locationId/edit',
          data: {
            roles: ['user']
          },
          templateUrl: 'modules/locations/views/edit-location.client.view.html'
        });
    }
]);
