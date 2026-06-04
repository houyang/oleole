'use strict';

// Configuring the Otournament module
angular.module('otournaments').run(['Menus',
	function (Menus) {
  Menus.addMenuItem('topbar', {
  title: 'Tournaments',
  state: 'otournaments',
  type: 'dropdown',
  position: 4,
  isPublic: true});

  Menus.addSubMenuItem('topbar', 'otournaments', {
  title: 'mAllTournaments',
  state: 'otournaments.search',
  position: 1,
  isPublic: true});

  Menus.addSubMenuItem('topbar', 'otournaments', {
  title: 'directedTournaments',
  state: 'otournaments.managedTournaments',
  position: 3,
  isPublic: false,
  roles: ['director']});

  Menus.addSubMenuItem('topbar', 'otournaments', {
  title: 'mAddTournaments',
  state: 'otournaments.create',
  position: 4,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('topbar', 'otournaments', {
     title: 'mPlayTournaments',
     state: 'tournamentParticipation.myPlayerTournaments',
     position: 5,
     isPublic: false,
     roles: ['player']});


  //menu for tournament home page 
  var tournamentId = '';
  if (window.otournament)
  tournamentId = window.otournament._id;
 
  //tournament
  Menus.addMenuItem('tournament-topbar', {
  title: 'Tournament',
  state: 'otournaments',
  type: 'dropdown',
  position: 4,
  isPublic: true});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mTournamentHome',
  state: 'tournamentHome',
  position: 1,
  isPublic: true});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentProfile',
  state: 'otournaments.edit({tournamentId:\'' + tournamentId + '\'})',
  position: 2,
  isPublic: false,
  roles: ['director']});

  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageDivisions',
  state: 'otournaments.managedDivisions({tournamentId:\'' + tournamentId + '\'})',
  position: 3,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentTeams',
  state: 'otournaments.managedTeams({tournamentId:\'' + tournamentId + '\'})',
  position: 4,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentGames',
  state: 'otournaments.managedGames({tournamentId:\'' + tournamentId + '\'})',
  position: 5,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentInfo',
  state: 'otournaments.managedDocs({tournamentId:\'' + tournamentId + '\'})',
  position: 6,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentSponsors',
  state: 'sponsors.mymanaged',
  position: 7,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentReferees',
  state: 'otournaments.managedReferees({tournamentId:\'' + tournamentId + '\'})',
  position: 8,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
  title: 'mManageTournamentFields',
  state: 'ofields.managed',
  position: 9,
  isPublic: false,
  roles: ['director']});
  Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
    title: 'mPlayTournaments',
    state: 'tournamentParticipation.myPlayerTournaments',
    position: 10,
    isPublic: false,
    roles: ['player']});
 

  //players
  Menus.addMenuItem('tournament-topbar', {
  title: 'Players',
  state: 'otournaments.oplayers',
  type: 'dropdown',
  position: 3,
  isPublic: true});

  Menus.addSubMenuItem('tournament-topbar', 'otournaments.oplayers', {
  title: 'mAllPlayers',
  state: 'otournaments.search-players({tournamentId:\'' + tournamentId + '\'})',
  position: 1,
  isPublic: true});
  Menus.addSubMenuItem('topbar', 'otournaments.oplayers', {
    title: 'mMyPlayerProfile',
    state: 'oplayers.myProfile',
    position: 2,
    isPublic: false,
    roles: ['player']
  });

  /*
    Menus.addSubMenuItem('tournament-topbar', 'otournaments.oplayers', {
    		 title: 'mManageTournamentPlayers',
    		 state: 'otournaments.playerManagement',
    		 position: 2,
    		 isPublic: false,
    		 roles: ['director']});
    		 
    		 Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
    		 title: 'TeamPlayersMgmt',
    		 state: 'otournaments.playerManagement({tournamentId:\'' + tournamentId + '\'})',
    		 position: 1,
    		 isPublic: false,
    		 roles: ['manager']});
    		 
    		 Menus.addSubMenuItem('tournament-topbar', 'otournaments', {
    		 title: 'TournamentInformation',
    		 state: 'otournaments.playerTournamentInfo',
    		 position: 1,
    		 isPublic: false,
    		 roles: ['player']});*/
    
  //teams
  Menus.addMenuItem('tournament-topbar', {
  title: 'Teams',
  state: 'otournaments.teams',
  type: 'dropdown',
  position: 2,
  isPublic: true});

  Menus.addSubMenuItem('tournament-topbar', 'otournaments.teams', {
  title: 'mAllTeams',
  state: 'otournaments.teams({tournamentId:\'' + tournamentId + '\'})',
  position: 1,
  isPublic: true});

  Menus.addSubMenuItem('tournament-topbar', 'otournaments.teams', {
  title: 'mTeamsManaged',
  state: 'oteams.myManagedTeams',
  position: 2,
  isPublic: false,
  roles: ['manager']});

  Menus.addSubMenuItem('topbar', 'otournaments.teams', {
    title: 'mPlayTeams',
    state: 'oteams.myPlayingTeams',
    position: 3,
    isPublic: false,
    roles: ['player']
  });

  /* Menus.addSubMenuItem('tournament-topbar', 'otournaments.teams', {
  		 title: 'ApproveRejectTeam',
  		 state: 'otournaments.managedTeams({tournamentId:\'' + tournamentId + '\'})',
  		 position: 1,
  		 isPublic: false,
  		 roles: ['director']});*/
  //games
  Menus.addMenuItem('tournament-topbar', {
  title: 'Games',
  state: 'otournaments.games',
  type: 'dropdown',
  position: 1,
  isPublic: true});

  Menus.addSubMenuItem('tournament-topbar', 'otournaments.games', {
  title: 'mAllGames',
  state: 'otournaments.games({tournamentId:\'' + tournamentId + '\'})',
  position: 1,
  isPublic: true});

  Menus.addSubMenuItem('tournament-topbar', 'otournaments.games', {
    title: 'mPlayerGames',
    state: 'ogames.myPlayerGames',
    position: 2,
    isPublic: false,
    roles: ['player']
  });
  /*
  		 Menus.addSubMenuItem('topbar', 'otournaments', {
  		 title: 'mPlayTournaments',
  		 state: 'otournaments.play',
  		 position: 2,
  		 isPublic: false});
  		 
  		 Menus.addSubMenuItem('topbar', 'otournaments', {
  		 title: 'mCoachTournaments',
  		 state: 'otournaments.coach',
  		 position: 3,
  		 isPublic: false});
  		 
  		 Menus.addSubMenuItem('topbar', 'otournaments', {
  		 title: 'mRefereeTournaments',
  		 state: 'otournaments.referee',
  		 position: 4,
  		 isPublic: false});
  		 
  		 Menus.addSubMenuItem('topbar', 'otournaments', {
  		 title: 'mManageTournaments',
  		 state: 'otournaments.manage',
  		 position: 5,
  		 isPublic: false});
  		 */
  
}
]);
