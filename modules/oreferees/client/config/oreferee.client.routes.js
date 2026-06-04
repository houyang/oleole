'use strict';

//Setting up route
angular.module('oreferees').config(['$stateProvider',
  function ($stateProvider) { 
    $stateProvider.
      state('oreferees', {
        abstract: true,
        url: '/oreferees',
        template: '<ui-view/>'
      }).
      state('oreferees.search', {
        url: '/search',
        templateUrl: 'modules/oreferees/views/search-oreferees.client.view.html'
      }).
      state('oreferees.myProfile', {
        url: '/profile/view',
        data: {
          roles: ['referee']
        },
        templateUrl: 'modules/oreferees/views/view-oreferee.client.view.html'
      }).
      state('oreferees.editProfile', { 
        url: '/profile/edit',
        //data: {  roles: ['referee']  }, //disabled for home page to link
        templateUrl: 'modules/oreferees/views/edit-oreferee.client.view.html'
      }).
      state('oreferees.view', {
        url: '/:refereeId',
        templateUrl: 'modules/oreferees/views/view-oreferee.client.view.html'
      }).
      state('oreferees.myhome', {
        url: '/myrefereegames',
        data: {
          roles: ['referee']
        },
        templateUrl: 'modules/ogames/views/referee-ogames.client.view.html'
      }).
      state('oreferees.myRefereeGames', {
        url: '/myrefereegames', 
        templateUrl: 'modules/ogames/views/referee-ogames.client.view.html'
      }).
      state('oreferees.edit', { 
        url: '/:refereeId/edit',
        data: {
          roles: ['referee']
        },
        templateUrl: 'modules/oreferees/views/edit-oreferee.client.view.html'
      });
  }
]);