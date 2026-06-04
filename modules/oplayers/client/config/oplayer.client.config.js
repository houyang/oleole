'use strict';

// Configuring the Ogames module
angular.module('oplayers').run(['Menus',
  function (Menus) {

    Menus.addMenuItem('topbar', {
      title: 'mAllStaffs',
      state: 'staffs',
      type: 'dropdown',
      position: 3,
      isPublic: true
    });

    Menus.addSubMenuItem('topbar', 'staffs', {
      title: 'mAllPlayers',
      state: 'oplayers.search',
      position: 1,
      isPublic: true
    });
    
    Menus.addSubMenuItem('topbar', 'staffs', {
      title: 'mAllReferees',
      state: 'oreferees.search',
      position: 2,
      isPublic: true
    });

    Menus.addSubMenuItem('topbar', 'staffs', {
      title: 'mAllCoaches',
      state: 'ocoaches.search',
      position: 3,
      isPublic: true
    });


    Menus.addSubMenuItem('topbar', 'staffs', {
      title: 'mMyPlayerProfile',
      state: 'oplayers.myProfile',
      position: 4,
      isPublic: false,
      roles:['player']
    });
    Menus.addSubMenuItem('topbar', 'staffs', {
      title: 'mMyRefereeProfile',
      state: 'oreferees.myProfile',
      position: 5,
      isPublic: false,
      roles:['referee']
    });

    Menus.addSubMenuItem('topbar', 'staffs', {
      title: 'mMyCoachProfile',
      state: 'ocoaches.myProfile',
      position: 6,
      isPublic: false,
      roles:['coach']
    });


  }
]);