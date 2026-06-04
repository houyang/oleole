'use strict';

//Setting up route
angular.module('oclubs').config(['$stateProvider',
  function($stateProvider) {
  
     
    // Oteams state routing
    $stateProvider.
      state('oclubs', {
        abstract: true,
        url: '/oclubs',
        template: '<ui-view/>'
      }).
      state('oclubs.search', {
        url: '/',
        templateUrl: 'modules/oclubs/views/search-oclubs.client.view.html'
      }). 
      state('oclubs.create', { 
        url: '/create',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oclubs/views/create-oclub.client.view.html',
        authenticate: true
      }).
      state('oclubs.mymanaged', { 
        url: '/managed/me',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oclubs/views/managed-oclubs.client.view.html'
      }).
      state('oclubs.myplayed', { 
        url: '/played/me',
        templateUrl: 'modules/oclubs/views/played-oclubs.client.view.html'
      }).
      state('oclubs.mycoached', { 
        url: '/coached/me',
        templateUrl: 'modules/oclubs/views/coached-oclubs.client.view.html'
      }).
      state('oclubs.played', {
        url: '/played/:userId',
        templateUrl: 'modules/oclubs/views/played-oclubs.client.view.html',
        data: {
          roles: ['player']
        }
      }).
      state('oclubs.coached', {
        url: '/coached/:userId',
        templateUrl: 'modules/oclubs/views/coached-oclubs.client.view.html'
      }).
      state('oclubs.managed', {
        url: '/managed/:userId',
        templateUrl: 'modules/oclubs/views/managed-oclubs.client.view.html'
      }).
      state('oclubs.teams', {
        url: '/:clubId/teams',
        templateUrl: 'modules/oclubs/views/list-oclub-teams.client.view.html'
      }).
      state('oclubs.members', {
        url: '/:clubId/members',
        templateUrl: 'modules/ocmembers/views/managed-ocmembers.client.view.html'
      }).
      state('oclubs.addTeam', {
        url: '/:clubId/add-teams',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oclubs/views/add-oclub-team.client.view.html'
      }).
      state('oclubs.membersAdd', {
        url: '/:clubId/members/add',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/ocmembers/views/add-ocmember.client.view.html'
      }).
      state('oclubs.membersInvite', {
        url: '/:clubId/members/invite',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/ocmembers/views/invite-ocmember.client.view.html'
      }).
      state('oclubs.games', {
        url: '/:clubId/games',
        templateUrl: 'modules/oclubs/views/list-oclub-games.client.view.html'
      }).
      state('oclubs.edit', { 
        url: '/:clubId/edit',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oclubs/views/edit-oclub.client.view.html'
      }).
      state('oclubs.view', {
        url: '/:clubId',
        templateUrl: 'modules/oclubs/views/view-oclub.client.view.html'
      }).
      state('nooclubs', {
        url: '/nooclubs',
        templateUrl: 'modules/oclubs/views/no-oclub-exists.client.html'
      });
  }
]);
