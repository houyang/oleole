'use strict';

angular.module('users').controller('AuthenticationController', ['$scope', '$rootScope', '$http', '$location', '$state', '$translate', 'Authentication', '$window',
	function($scope, $rootScope, $http, $location, $state, $translate, Authentication, $window) {
  $scope.authentication = Authentication;
  $scope.agentMode = false;

  $scope.credentials = {};
  $scope.modelOptions = {
    updateOn: 'blur'
    //Debounce: { default: 1000, blur: 0 }
  };

  $scope.supportedRoles = Authentication.getFuncRoleAndNames();

  $scope.logout = function() {
    $rootScope.$emit('logout');
    $scope.authentication.user = null;
    $location.path('/api/auth/signout');
  };
  // If user is not signed in then redirect back home
  //if ($scope.authentication.user) $location.path('/');
  $scope.customSignin = function() {
    if ($scope.authentication && $scope.authentication.user) {
      $scope.authentication.user = null;
      $scope.user = null;
      $location.path('/api/auth/initsignin');
    }

  };
  $scope.customSignup = function() {

    if ($scope.authentication && $scope.authentication.user) {
      $scope.authentication.user = null;
      $scope.user = null;
      $location.path('/api/auth/initsignup');
    }

    var agent = $location.search();
    if (!agent)
    return;
    if (agent.oteamId) {
      $scope.agentMode = true;
      $scope.oteam = agent.oteam;
      $scope.oteamId = agent.oteamId;
      $scope.agentName = agent.name;
    }
    if (agent.oclubId) {
      $scope.agentMode = true;
      $scope.oclubId = agent.oclubId;
      $scope.agentName = agent.name;
    }
    if (agent.tournamentId) {
      $scope.agentMode = true;
      $scope.tournamentId = agent.tournamentId;
      $scope.agentName = agent.name;
    } 
    $scope.credentials.defaultRole = agent.role || 'player';

    fetchCaptcha();

  };

  $scope.recoverUsername = function(forgotUsernameForm) {
    if ((forgotUsernameForm.email.$invalid && forgotUsernameForm.cellphone.$invalid) || forgotUsernameForm.verificationCode.$invalid) {
      return;
    }

    $http.post('/api/auth/recoverusername', $scope.credentials).success(function(response) {
      $scope.success = true;
      $scope.error = null;
    }).error(function(response) {
      console.log('error');
      $scope.error = $translate.instant(response.message);
      $scope.success = false;
    });
  };

  function fetchCaptcha() {

    var captchEndPoint = '/api/auth/captcha';
    //Check for test mode
    if ($location.search().test) {
      captchEndPoint += '?test=true';
    }
    $http.get(captchEndPoint).success(function(response) {
      $scope.captchaImage = response;
    }).error(function(error) {
      $scope.error = $translate.instant(error.message);
      console.log(error.message);
    });
  }

  $scope.generateCaptcha = function() {
    fetchCaptcha();
    console.log('Captcha regenerated');
  };

  $scope.signup = function(isValid) {
    if (!isValid) {
      console.log('Not Valid');
      return;
    }

    $scope.credentials.language = $translate.use();

    $http.post('/api/auth/signup', $scope.credentials).success(function(user) {
      // If successful we assign the response to the global user model
      $scope.authentication.user = user;
      
      

      var q = $location.search();
      // If (q.invitationId && q.invitationToken) {
      //    InvitationService.accept(q.invitationId, q.invitationToken);
      // }
      //if (user.wizard.status === 'post') {


      //}
      // $state.go('setup-wizard.' + user.defaultRole);
      return $scope.gotoHome();

    }).error(function(response) {
      console.log('Signup error');
      $scope.error = $translate.instant(response.message);
    });
  };

  $scope.gotoHome = function() {
    console.log(Authentication.user);
    if (Authentication.user.defaultRole ==='manager'){
      $state.go('oteams.myManagedTeams'); 
    } else if (Authentication.user.defaultRole ==='director'){
      $state.go('otournaments.managedTournaments'); 
    } else if (Authentication.user.defaultRole ==='player'){
      $state.go('tournamentParticipation.myPlayerTournaments');//ogames.myPlayerGames'); 
    } else if (Authentication.user.defaultRole ==='refereer'){
      $state.go('ogames.myRefereeGames'); 
    } else {
      $state.go('home'); 
    } 
  };

  $scope.signin = function() {
    if (!$scope.credentials.username) {
      $scope.error = $translate.instant('deUsernameRequired');
      return;
    }
    $scope.credentials.username = $scope.credentials.username.toLowerCase();
    if (!$scope.credentials.password) {
      $scope.error = $translate.instant('dePasswordRequired');
      return;
    }
    $http.post('/api/auth/signin', $scope.credentials).success(function(user) {
      // If successful we assign the response to the global user model
      $scope.authentication.user = user;

      //Redirect to the url if there is redirectUrl
      if ($state.previous) {
        return $state.go($state.previous.state.name, $state.previous.params);
        //return $location.url(redirectUrl);
      }

      //if (user.wizard.status === 'post' || user.defaultRole === 'user') {
      return $scope.gotoHome();
   // }

   // $state.go('setup-wizard.' + user.defaultRole);
    }).error(function(response) {
      $scope.error = $translate.instant(response.message);
    });
  };
  $scope.customAdminSignin = function() {
    if ($scope.authentication && $scope.authentication.user) {
      $scope.authentication.user = null;
      $scope.user = null;
      $location.path('/api/auth/initadminsignin');
    }

  };
  $scope.adminSignin = function() {
    $http.post('/api/auth/admin-signin', $scope.credentials).success(function(user) {
      // If successful we assign the response to the global user model
      $scope.authentication.user = user;

      var redirectUrl = $location.search().redirectUrl;
      //Redirect to the url if there is redirectUrl
      if (redirectUrl) {
        return $location.url(redirectUrl);
      }

      return $scope.gotoHome();

    }).error(function(response) {
      $scope.error = $translate.instant(response.message);
    });
  };
	}
]);
