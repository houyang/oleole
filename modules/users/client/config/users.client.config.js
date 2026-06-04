'use strict';

// Config HTTP Error Handling
angular.module('users').config(['$httpProvider',
	function($httpProvider) {
  // Set the httpProvider "not authorized" interceptor
  $httpProvider.interceptors.push(['$q', '$location', 'Authentication',
			function($q, $location, Authentication) {
  return {
    responseError: function(rejection) {
      switch (rejection.status) {
        case 401:
          // Deauthenticate the global user
          Authentication.user = null;

          // Redirect to signin page
          var redirectUrl = $location.url();
          console.log(redirectUrl);
          $location.path('/authentication/signin').search({redirectUrl: redirectUrl});
          break;
        case 403:
          // Add unauthorized behaviour
          $location.path('unauthorized');
          break;
      }

      return $q.reject(rejection);
    }
  };
			}
		]);
	}
]);
