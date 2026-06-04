'use strict';

// Configuring the Oclub module
angular.module('ofields').run(['Menus',
	function (Menus) {
  
  /*Menus.addMenuItem('topbar', {
    title: 'Fields',
    state: 'ofields',
    type: 'dropdown',
    position: 5,
    isPublic: true
  });*/
  
  Menus.addSubMenuItem('topbar', 'oclubs', {
    title: 'mAllFields',
    state: 'ofields.search',
    position: 1,
    isPublic: true
  });
        
  Menus.addSubMenuItem('topbar', 'oclubs', {
    title: 'mAddFields',
    state: 'ofields.create',
    position: 5,
    isPublic: false,
    roles: ['manager', 'director']
    
  });
	}
]);