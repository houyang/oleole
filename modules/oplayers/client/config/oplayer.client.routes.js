'use strict';

//Setting up route
angular.module('oplayers').config(['$stateProvider',
  function ($stateProvider) {
 
    $stateProvider.
      state('oplayers', {
        abstract: true,
        url: '/oplayers',
        template: '<ui-view/>'
      }).
      state('oplayers.search', {
        url: '',
        templateUrl: 'modules/oplayers/views/search-oplayers.client.view.html'
      }).
      state('oplayers.myProfile', { 
        url: '/profile/view',
        templateUrl: 'modules/oplayers/views/view-oplayer.client.view.html'
      }).
      state('oplayers.editProfile', { 
        url: '/profile/edit',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/oplayers/views/edit-oplayer.client.view.html'
      }).
      state('oplayers.myPlayerGames', {
        url: '/myplayergames',
        templateUrl: 'modules/ogames/views/player-ogames.client.view.html'
      }). 
      state('oplayers.myhome', {
        url: '/myhome',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/ogames/views/player-ogames.client.view.html'
      }). 
      state('oplayers.viewbyUserId', {
        url: '/users/:userId',
        templateUrl: 'modules/oplayers/views/view-oplayer.client.view.html'
      }).
      state('oplayers.view', {
        url: '/:playerId',
        templateUrl: 'modules/oplayers/views/view-oplayer.client.view.html'
      }).
      state('oplayers.edit', { 
        url: '/:playerId/edit',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/oplayers/views/edit-oplayer.client.view.html'
      });
  }
]);