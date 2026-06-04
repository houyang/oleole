'use strict';

//Setting up route
angular.module('otmembers').config(['$stateProvider',
	function($stateProvider) {
     
  // otmembers state routing
  $stateProvider.
      state('otmembers', {
        abstract: true,
        url: '/otmembers',
        template: '<ui-view/>'
      }).
      state('otmembers.edit', { 
        url: '/:otmemberId/edit',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/otmembers/views/edit-otmember.client.view.html'
      });
}
]);