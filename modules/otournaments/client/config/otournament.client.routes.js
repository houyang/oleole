'use strict';

//Setting up route
angular.module('otournaments').config(['$stateProvider', 
  function($stateProvider) {
    // Otournaments state routing
    
    
    $stateProvider.
      state('otournaments', {
        abstract: true,
        url: '/otournaments',
        template: '<ui-view/>'
      }).
      state('otournaments.create', { 
        url: '/create',
        //data:{roles:['director']}, //disalbe for home page
        templateUrl: 'modules/otournaments/views/create-tournament.client.view.html'
      }).
      state('otournaments.search', {
        url: '/search',
        templateUrl: 'modules/otournaments/views/search-tournaments.client.view.html'
      }).
      state('otournaments.managedTournaments', {
        url: '/managed-tournaments',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-tournaments.client.view.html'
      }).
      state('otournaments.profile', {
        url: '/:tournamentId',
        templateUrl: 'modules/otournaments/views/otournament-profile.client.view.html'
      }).
      state('otournaments.divisions', {
        url: '/:tournamentId/divisions',
        templateUrl: 'modules/otournaments/views/list-otournament-divisions.client.view.html'
      }).
      state('otournaments.managedDivisions', { 
        url: '/:tournamentId/divisions/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-divisions.client.view.html'
      }).
      state('otournaments.teams', {
        url: '/:tournamentId/teams',
        templateUrl: 'modules/otournaments/views/list-otournament-oteams.client.view.html'
      }).
      state('otournaments.managedTeams', { 
        url: '/:tournamentId/teams/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-oteams.client.view.html'
      }).
      state('otournaments.referees', {
        url: '/:tournamentId/referees',
        templateUrl: 'modules/otournaments/views/list-otournament-oreferees.client.view.html'
      }).
      state('otournaments.managedReferees', { 
        url: '/:tournamentId/referees/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-referees.client.view.html'
      }).
      state('otournaments.games', {
        url: '/:tournamentId/games',
        templateUrl: 'modules/otournaments/views/list-otournament-games.client.view.html'
      }).
      state('otournaments.managedGames', { 
        url: '/:tournamentId/games/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-games.client.view.html'
      }).
      state('otournaments.edocs', {
        url: '/:tournamentId/edocs',
        templateUrl: 'modules/otournaments/views/list-otournament-docs.client.view.html'
      }).
      state('otournaments.invite', {
        url: '/:tournamentId/invite',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/invite-team.client.view.html'
      }).
      state('otournaments.managedDocs', { 
        url: '/:tournamentId/docs/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-docs.client.view.html'
      }).
      state('otournaments.createDivision', { 
        url: '/:tournamentId/divisions/create',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/create-division.client.view.html'
      }).
      state('otournaments.edit', { 
        url: '/:tournamentId/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/edit-tournament.client.view.html'
      }).
      state('otournaments.apply', { 
        url: '/:tournamentId/apply',
        data: {
          roles: ['director', 'manager']
        },
        templateUrl: 'modules/otournaments/views/apply-division.client.view.html'
      }).
      state('otournaments.search-players', {
        url: '/:tournamentId/search-players', 
        templateUrl: 'modules/otournaments/views/tournament-participations/search-otournament-players.client.view.html'
      }). 
      state('otournaments.players', {
        url: '/:tournamentId/players',
        data: {
          roles: ['director', 'manager']
        },
        templateUrl: 'modules/otournaments/views/tournament-participations/list-otournament-players.client.view.html'
      }). 
      state('otournaments.teamPlayers', {
        url: '/:tournamentId/oteams/:teamId/players',
        templateUrl: 'modules/otournaments/views/tournament-participations/list-otournament-players.client.view.html'
      }).    
      state('otournaments.managedPlayers', { 
        url: '/:tournamentId/oteams/:teamId/players/edit',
        data: {
          roles: ['director', 'manager']
        },
        templateUrl: 'modules/otournaments/views/tournament-participations/managed-otournament-players.client.view.html'
      }).
      state('otournaments.standings', {
        url: '/:tournamentId/standings',
        templateUrl: 'modules/otournaments/views/tournament-standings.client.view.html'
      }).
      state('otournaments.managedStandings', {
        url: '/:tournamentId/standings/edit',data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-tournament-standings.client.view.html'
      }).
      state('otournaments.playerStandings', {
        url: '/:tournamentId/player-standings',
        templateUrl: 'modules/otournaments/views/tournament-player-standings.client.view.html'
      }).
      state('otournaments.managedPlayerStandings', {
        url: '/:tournamentId/standings/edit',data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/managed-tournament-player-standings.client.view.html'
      }).
      state('otournaments.directorHome', {
        url: '/:tournamentId/director-home',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/tournament-director-home.client.view.html'
      }).
      state('odivisions',
        {
        abstract: true,
        url: '/odivisions',
        template: '<ui-view/>'
      }).
      state('odivisions.profile', {
        url: '/:divisionId',
        templateUrl: 'modules/otournaments/views/odivision-profile.client.view.html'
      }).
      state('odivisions.games', {
        url: '/:divisionId/games',
        templateUrl: 'modules/otournaments/views/list-otournament-games.client.view.html'
      }).
      state('odivisions.managedGames', {
        url: '/:divisionId/games/edit',
        data: {
          roles: ['director', 'referee']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-games.client.view.html'
      }).
      state('odivisions.teams', {
        url: '/:divisionId/teams',
        templateUrl: 'modules/otournaments/views/list-otournament-oteams.client.view.html'
      }).
      state('odivisions.managedTeams', {
        url: '/:divisionId/teams/edit',
        data: {
          roles: ['director', 'manager']
        },
        templateUrl: 'modules/otournaments/views/managed-otournament-oteams.client.view.html'
      }).
      state('odivisions.invite', {
        url: '/:divisionId/invite',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/invite-team.client.view.html'
      }).
      state('odivisions.acceptInvitation', {
        url: '/:divisionId/accept-invitation/oteams/:teamId',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otournaments/views/accept-invitation.client.view.html'
      }).
      state('odivisions.edit', { 
        url: '/:divisionId/edit',
        data: {
          roles: ['director']
        },
        templateUrl: 'modules/otournaments/views/edit-division.client.view.html'
      }).
      state('tournamentParticipation', {
        abstract: true,
        url: '/tournament-participations',
        template: '<ui-view/>'
      }).
      state('tournamentParticipation.teamView', {
        url: '/:tournamentParticipationId/team/view',
        templateUrl: 'modules/otournaments/views/list-players.client.view.html'
      }).
      state('tournamentParticipation.players', {
        url: '/:tournamentParticipationId/players',
        templateUrl: 'modules/otournaments/views/tournament-participations/list-players.client.view.html'
      }).
      state('tournamentParticipation.myPlayerTournaments', {
        url: '/users',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/otournaments/views/played-tournaments.client.view.html'
      }).
      state('tournamentParticipation.playerTournaments', {
        url: '/users/:userId',
        data: {
          roles: ['player']
        },
        templateUrl: 'modules/otournaments/views/player-tournaments.client.view.html'
      }).
      state('tournamentParticipation.managedPlayers', {
        url: '/:tournamentParticipationId/managedplayers',
        data: {
          roles: ['director', 'manager']
        },
        templateUrl: 'modules/otournaments/views/tournament-participations/managed-otournament-players.client.view.html'
      }).
      state('tournamentParticipation.editPlayer', {
        url: '/:tournamentParticipationId/managedplayers/:tournamentPlayerId/edit',
        data: {
          roles: ['director', 'manager']
        },
        templateUrl: 'modules/otournaments/views/tournament-participations/player-edit.client.view.html'
      }).
      state('tournamentParticipation.acceptLiability', {
        url: '/:tournamentParticipationId/accept-liability',
        templateUrl: 'modules/otournaments/views/tournament-participations/accept-liability.client.view.html'
      }).
      state('tournamentParticipation.acceptInsurance', {
        url: '/:tournamentParticipationId/accept-insurance',
        templateUrl: 'modules/otournaments/views/tournament-participations/accept-insurance.client.view.html'
      }).
      state('otournaments.playerSignup', {
        url: '/:tournamentId/oteams/:teamId/users/:userId',
        templateUrl: 'modules/otournaments/views/tournament-participations/player-signup.client.view.html'
      }).
      state('oteams.participatingTournaments', {
        url: '/:teamId/participating-tournaments',
        templateUrl: 'modules/otournaments/views/participating-tournaments.client.view.html'
      });
  }
]);
