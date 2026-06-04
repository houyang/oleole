'use strict';

//Setting up route
angular.module('ocmembers').config(['$stateProvider',
	function($stateProvider) {
     
  // ocmembers state routing
  $stateProvider.
      state('ocmembers', {
        abstract: true,
        url: '/ocmembers',
        template: '<ui-view/>'
      }).
      state('ocmembers.edit', { 
        url: '/:ocmemberId/edit',
        data: {
          roles: ['manager']
        },
        templateUrl: 'modules/ocmembers/views/edit-ocmember.client.view.html'
      });
}
]);