'use strict';

//Setting up route
angular.module('oteams').config(['$stateProvider',
  function($stateProvider) {
   
    // Oteams state routing
    $stateProvider.
      state('oteams', {
        abstract: true,
        url: '/oteams',
        template: '<ui-view/>'
      }).
      state('oteams.playingTeams', {
        url: '/playing/:userId',
        templateUrl: 'modules/oteams/views/playing-oteams.client.view.html'
      }).
      state('oteams.coachingTeams', {
        url: '/coaching/:userId',
        templateUrl: 'modules/oteams/views/coaching-oteams.client.view.html'
      }).
      state('oteams.managedTeams', {
        url: '/managed/:userId',
        templateUrl: 'modules/oteams/views/managed-oteams.client.view.html'
      }).
      state('oteams.myTeams', { 
        url: '', 
        templateUrl: 'modules/oteams/views/search-oteams.client.view.html'
      }).
      state('oteams.myPlayingTeams', {
        url: '/playing', 
        templateUrl: 'modules/oteams/views/playing-oteams.client.view.html'
      }).
      state('oteams.myCoachingTeams', {
        url: '/coaching', 
        templateUrl: 'modules/oteams/views/coaching-oteams.client.view.html'
      }).
      state('oteams.myManagedTeams', {
        url: '/managed',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oteams/views/managed-oteams.client.view.html'
      }).
      state('oteams.search', {
        url: '/search?keywords',
        templateUrl: 'modules/oteams/views/search-oteams.client.view.html'
      }).
      state('oteams.create', { 
        url: '/create',
        //data: {    roles: ['manager']}, //disabled for home page
        templateUrl: 'modules/oteams/views/create-oteam.client.view.html',
        authenticate: true
      }).
      state('oteams.invite', { 
        url: '/:teamId/invite',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otmembers/views/invite-otmember.client.view.html'
      }).
      state('oteams.myprofile', {
        url: '/profile',
        templateUrl: 'modules/oteams/views/view-oteam.client.view.html'
      }).
      state('oteams.edit', { 
        url: '/:teamId/edit',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oteams/views/edit-oteam.client.view.html'
      }).
      state('oteams.view', {
        url: '/:teamId',
        templateUrl: 'modules/oteams/views/view-oteam.client.view.html'
      }).
      state('oteams.managedMembers', {
        url: '/:teamId/members/managed',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otmembers/views/managed-otmembers.client.view.html'
      }).
      state('oteams.members', {
        url: '/:teamId/members',
        templateUrl: 'modules/otmembers/views/list-otmembers.client.view.html'
      }).
      state('oteams.games', {
        url: '/:teamId/games',
        templateUrl: 'modules/ogames/views/oteam-ogames.client.view.html'
      }).
      state('oteams.managedgames', {
        url: '/:teamId/managedgames',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oteams/views/managed-oteam-ogames.client.view.html'
      }).
      state('oteams.tournaments', {
        url: '/:teamId/tournaments',
        templateUrl: 'modules/otournaments/views/participating-tournaments.client.view.html'
      }).  
      state('oteams.manageTournamentPlayers', { 
        url: '/tournamentParticipations/:tournamentParticipationId/managedplayers',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otournaments/views/tournament-participations/team-managed-otournament-players.client.view.html'
      }).
      state('oteams.tournamentsApply', {
        url: '/:teamId/tournaments/apply',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/oteams/views/apply-tournaments.client.view.html'
      }).
      state('oteams.managedtournaments', {
        url: '/:teamId/managedtournaments',
        templateUrl: 'modules/oteams/views/managed-team-tournaments.client.view.html'
      }).
      state('oteams.membersJoin', { 
        url: '/:teamId/members/join',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/oteams/views/join-oteam.client.view.html'
      }).
      state('oteams.membersAdd', { 
        url: '/:teamId/members/add',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otmembers/views/add-otmember.client.view.html'
      }).
      state('oteams.membersInvite', { 
        url: '/:teamId/members/invite',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otmembers/views/invite-otmember.client.view.html'
      }).
      state('nooteams', {
        url: '/nooteams',
        templateUrl: 'modules/oteams/views/no-oteam-exists.client.html'
      });
  }
]);
