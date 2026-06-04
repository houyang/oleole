'use strict';

//Setting up route
angular.module('messages').config(['$stateProvider',
  function ($stateProvider) {
    // Messages state routing
    $stateProvider.
        state('threads', {
          abstract: true,
          url: '/messages',
          template: '<ui-view/>'
        }).
        state('threads.list', {
          url: '',
          data: {
            roles: ['user']
          },
          templateUrl: 'modules/messages/views/list-threads.client.view.html'
        }).
        state('threads.create', {
          url: '/create',
          data: {
            roles: ['user']
          },
          templateUrl: 'modules/messages/views/create-thread.client.view.html'
        }).
        state('threads.view', {
          url: '/:threadId',
          data: {
            roles: ['user']
          },
          templateUrl: 'modules/messages/views/view-thread.client.view.html'
        });
  }
]);
