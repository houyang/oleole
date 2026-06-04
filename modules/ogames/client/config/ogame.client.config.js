'use strict';

// Configuring the Ogames module
angular.module('ogames').run(['Menus',
  function (Menus) {

    Menus.addMenuItem('topbar', {
      title: 'Games',
      state: 'ogames',
      type: 'dropdown',
      position: 1,
      isPublic: true
    });

    Menus.addSubMenuItem('topbar', 'ogames', {
      title: 'mAllGames',
      state: 'ogames.search',
      position: 2,
      isPublic: true
    });

    Menus.addSubMenuItem('topbar', 'ogames', {
      title: 'mPlayerGames',
      state: 'ogames.myPlayerGames',
      position: 3,
      isPublic: false,
      roles: ['player']
    });
    Menus.addSubMenuItem('topbar', 'ogames', {
         title: 'mCoachGames',
         state: 'ogames.myCoachGames',
         position: 4,
         isPublic: false,
         roles: ['coach']
       });
    Menus.addSubMenuItem('topbar', 'ogames', {
         title: 'mRefereeGames',
         state: 'ogames.myRefereeGames',
         position: 5,
         isPublic: false,
         roles: ['referee']
       });
		
    Menus.addSubMenuItem('topbar', 'ogames', {
      title: 'mManagedGames',
      state: 'ogames.myManagedGames',
      position: 6,
      isPublic: false,
      roles: ['manager']
    });
    Menus.addSubMenuItem('topbar', 'ogames', {
      title: 'mAddGames',
      state: 'ogames.create',
      position: 7,
      isPublic: false,
      roles: ['manager']
    });
  }
]);
