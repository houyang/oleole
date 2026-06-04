'use strict';

// Configuring the Oclub module
angular.module('oclubs').run(['Menus',
	function (Menus) {

  Menus.addMenuItem('topbar', {
    title: 'Clubs',
    state: 'oclubs',
    type: 'dropdown',
    position: 5,
    isPublic: true
  });

  Menus.addSubMenuItem('topbar', 'oclubs', {
    title: 'mAllClubs',
    state: 'oclubs.search',
    position: 1,
    isPublic: true
  });
  /*
  Menus.addSubMenuItem('topbar', 'oclubs', {
      title: 'mPlayClubs',
      state: 'oclubs.myplayed',
      position: 2,
      isPublic: false,
      roles: ['player']
    });
  Menus.addSubMenuItem('topbar', 'oclubs', {
      title: 'mCoachClubs',
      state: 'oclubs.mycoached',
      position: 3,
      isPublic: false,
      roles: ['coach']
    });
*/
  Menus.addSubMenuItem('topbar', 'oclubs', {
      title: 'mManageClubs',
      state: 'oclubs.mymanaged',
      position: 4,
      isPublic: false,
      roles: ['manager']
    });

  Menus.addSubMenuItem('topbar', 'oclubs', {
    title: 'mAddClubs',
    state: 'oclubs.create',
    position: 5,
    isPublic: false,
    roles: ['manager']
    
  });
	}
]);