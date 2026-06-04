'use strict';

// Configuring the Oteam module

angular.module('oteams').run(['Menus',
function(Menus) {
  Menus.addMenuItem('topbar', {
    title: 'Teams',
    state: 'oteams',
    type: 'dropdown',
    position: 2,
    isPublic: true
  });

  Menus.addSubMenuItem('topbar', 'oteams', {
    title: 'mAllTeams',
    state: 'oteams.search',
    position: 1,
    isPublic: true
  });

  Menus.addSubMenuItem('topbar', 'oteams', {
    title: 'mPlayTeams',
    state: 'oteams.myPlayingTeams',
    position: 2,
    isPublic: false,
    roles: ['player']
  });

  Menus.addSubMenuItem('topbar', 'oteams', {
    title: 'mCoachTeams',
    state: 'oteams.myCoachingTeams',
    position: 3,
    isPublic: false,
    roles: ['coach']
  });
  Menus.addSubMenuItem('topbar', 'oteams', {
    title: 'mTeamsManaged',
    state: 'oteams.myManagedTeams',
    position: 4,
    isPublic: false,
    roles: ['manager']
  });
  Menus.addSubMenuItem('topbar', 'oteams', {
    title: 'mAddTeams',
    state: 'oteams.create',
    position: 5,
    isPublic: false,
    roles: ['manager']
  });
}
]);