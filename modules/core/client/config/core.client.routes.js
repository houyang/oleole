'use strict';
/*angular.module('core', []).config(function($sceDelegateProvider) {
  console.log('ACE load....');
  $sceDelegateProvider.resourceUrlWhitelist([
    // Allow same origin resource loads.
    'self',
    //required for creating the cusomized bootstrap css
    'http://bootstrap-live-customizer.com/**',
    // Allow loading from our assets domain.  Notice the difference between * and **.
    '/modules/core/views/templates/view-baidumap.template.html**'
  ]);

  // The blacklist overrides the whitelist so the open redirect here is blocked.
  $sceDelegateProvider.resourceUrlBlacklist([
    'http://myapp.example.com/clickThru**'
  ]);
});
*/
// Setting up route
angular.module('core').config(['$stateProvider', '$urlRouterProvider',
	function($stateProvider, $urlRouterProvider) {
  // Redirect to home view when route not found
  $urlRouterProvider.otherwise('/');

  // Home state routing
  $stateProvider.
		state('unauthorized', {
  url: '/unauthorized',
  templateUrl: 'modules/core/views/unauthorized.client.view.html'
		}).
		state('aboutus', {
  url: '/aboutus',
  templateUrl: 'modules/core/views/html/aboutus.html'
		}).
		state('contactus', {
  url: '/contactus',
  templateUrl: 'modules/core/views/html/contactus.html'
		}).
		state('help', {
  url: '/help',
  templateUrl: 'modules/core/views/html/help.html'
		}).
		state('legal', {
  url: '/legal',
  templateUrl: 'modules/core/views/html/legal.html'
		}).
		state('support', {
  url: '/support',
  templateUrl: 'modules/core/views/html/support.html'
		}).
		state('test', {
  url: '/test',
  templateUrl: 'modules/core/views/html/test.html'
		}).
        state('tournamentHome', {
          url: '/tournaments/:tournamentCode',
          templateUrl: 'modules/core/views/html/tournament.html'
        }).
        state('clubHome', {
          url: '/clubs/:clubCode',
          templateUrl: 'modules/core/views/html/club.html'
        }).
        state('teamHome', {
          url: '/teams/:teamCode',
          templateUrl: 'modules/core/views/html/team.html'
        });
	}
]);
