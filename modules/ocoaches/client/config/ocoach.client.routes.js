'use strict';

//Setting up route
angular.module('ocoaches').config(['$stateProvider',
  function ($stateProvider) {
 
    $stateProvider.
      state('ocoaches', {
        abstract: true,
        url: '/ocoaches',
        template: '<ui-view/>'
      }).
      state('ocoaches.search', {
        url: '',
        templateUrl: 'modules/ocoaches/views/search-ocoaches.client.view.html'
      }).
      state('ocoaches.myProfile', { 
        url: '/profile/view',
        templateUrl: 'modules/ocoaches/views/view-ocoach.client.view.html'
      }).
      state('ocoaches.editProfile', {  
        url: '/profile/edit',
        data: {
          roles: ['coach']
        },
        templateUrl: 'modules/ocoaches/views/edit-ocoach.client.view.html'
      }).
      state('ocoaches.view', {
        url: '/:coachId',
        templateUrl: 'modules/ocoaches/views/view-ocoach.client.view.html'
      }).    
      state('ocoaches.myHome', {
        url: '/mycoachgames',
        templateUrl: 'modules/ogames/views/coach-ogames.client.view.html'
      }).    
      state('ocoaches.myCoachGames', {
        url: '/mycoachgames',
        templateUrl: 'modules/ogames/views/coach-ogames.client.view.html'
      }).
      state('ocoaches.edit', { 
        url: '/:coachId/edit',
        data: {
          roles: ['coach']
        },
        templateUrl: 'modules/ocoaches/views/edit-ocoach.client.view.html'
      });
  }
]);