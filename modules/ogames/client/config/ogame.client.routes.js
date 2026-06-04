'use strict';

//Setting up route
angular.module('ogames').config(['$stateProvider',
  function($stateProvider) {
    // Ogames state routing
    $stateProvider.
      state('ogames', {
        abstract: true,
        url: '/ogames',
        template: '<ui-view/>'
      }).
      state('ogames.playerGames', {
        url: '/player/:userId',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/ogames/views/player-ogames.client.view.html'
      }).
      state('ogames.coachGames', {
        url: '/coach/:userId',
        data: {
          roles: ['coach']
        },
        templateUrl: 'modules/ogames/views/coach-ogames.client.view.html'
      }). 
      state('ogames.refereeGames', {
        url: '/referee/:userId',
        data: {
          roles: ['referee']
        },
        templateUrl: 'modules/ogames/views/referee-ogames.client.view.html'
      }). 
      state('ogames.myPlayerGames', {
        url: '/myplayergames',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/ogames/views/player-ogames.client.view.html'
      }). 
      state('ogames.myRefereeGames', {
        url: '/myrefereegames',
        data: {
          roles: ['referee']
        },
        templateUrl: 'modules/ogames/views/referee-ogames.client.view.html'
      }).
      state('ogames.myCoachGames', {
        url: '/mycoachgames',
        data: {
          roles: ['coach']
        },
        templateUrl: 'modules/ogames/views/coach-ogames.client.view.html'
      }).
      state('ogames.myManagedGames', {
        url: '/mymanagedgames',
        data: {
          roles: ['manager', 'director']
        },
        templateUrl: 'modules/ogames/views/managed-ogames.client.view.html'
      }).
      state('ogames.search', {
        url: '/search?keywords',
        templateUrl: 'modules/ogames/views/search-ogames.client.view.html'
      }).
      state('odivisions.createGame', {
        url: '/:divisionId/create-game',
        authenticate: true,
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/ogames/views/create-ogame.client.view.html'
      }).
      state('odivisions.bulkAddGame', {
        url: '/:divisionId/bulk-add-game',
        authenticate: true,
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/ogames/views/bulk-add-game.client.view.html'
      }).
      state('otournaments.bulkAddGame', {
        url: '/:tournamentId/bulk-add-game',
        authenticate: true,
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/ogames/views/bulk-add-game.client.view.html'
      }).
      state('otournaments.createGame', {
        url: '/:tournamentId/create-game',
        authenticate: true,
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/ogames/views/create-ogame.client.view.html'
      }).
      state('ogames.create', {
        url: '/create',
        data: {
          roles: ['manager', 'director']
        },
        templateUrl: 'modules/ogames/views/create-ogame.client.view.html',
        authenticate: true
      }). 
      state('ogames.edit', {
        url: '/:gameId/edit',
        data: {
          roles: ['manager', 'director']
        },
        templateUrl: 'modules/ogames/views/edit-ogame.client.view.html'
      }).
      state('ogames.timeline', {
        url: '/:gameId/timeline',
        templateUrl: 'modules/ogames/views/timeline-ogame.client.view.html'
      }).
      state('ogames.coachDetails', {
        url: '/:gameId/coach-details/:teamSymbol',
        data: {
          roles: ['manager', 'coach', 'director']
        },
        templateUrl: 'modules/ogames/views/game-coach-details.client.view.html'
      }).
      state('ogames.updateResult', {
        url: '/:gameId/update-result',
        data: {
          roles: ['referee', 'manager', 'director']
        },
        templateUrl: 'modules/ogames/views/update-result-ogame.client.view.html'
      }).
      state('ogames.view', {
        url: '/:gameId',
        templateUrl: 'modules/ogames/views/view-ogame.client.view.html'
      });
  }
]);
