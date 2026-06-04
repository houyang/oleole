'use strict';

angular.module('users').controller('PasswordController', ['$scope', '$stateParams', '$http', '$location', '$translate', 'Authentication',
  function ($scope, $stateParams, $http, $location, $translate, Authentication) {
    $scope.authentication = Authentication;

    //If user is signed in then redirect back home
    if ($scope.authentication.user)
      $location.path('/');

    function fetchCaptcha() {

      var captchEndPoint = '/api/auth/captcha';
      //Check for test mode
      if ($location.search().test) {
        captchEndPoint += '?test=true';
      }
      $http.get(captchEndPoint).success(function (response) {
        $scope.captchaImage = response;
      }).error(function (error) {
        $scope.error = $translate.instant(error.message);
        console.log(error.message);
      });
    }

    $scope.generateCaptcha = function () {
      fetchCaptcha();
      console.log('Captcha regenerated');
    };

    // Submit forgotten password account id
    $scope.askForPasswordReset = function (forgetPwdFrom) {
      $scope.success = $scope.error = null;

      if (!$scope.credentials.username) {
        $scope.error = $translate.instant('deUsernameRequired');
        return;
      }
      $scope.credentials.username = $scope.credentials.username.toLowerCase();
      if (forgetPwdFrom.verificationCode.$invalid) {
        return;
      }
      $http.post('/api/auth/forgot', $scope.credentials).success(function (response) {
        // Show user success message and clear form
        $scope.credentials = null;
        $scope.infoMsg = response.message;

      }).error(function (response) {
        // Show user error message and clear form
        $scope.credentials = null;
        $scope.error = $translate.instant(response.message);
      });
    };

    // Change user password
    $scope.resetUserPassword = function () {
      $scope.success = $scope.error = null;

      $http.post('/api/auth/reset/' + $stateParams.token, $scope.passwordDetails).success(function (response) {
        // If successful show success message and clear form
        $scope.passwordDetails = null;

        // Attach user profile
        Authentication.user = response;

        // And redirect to the index page
        $location.path('/password/reset/success');
      }).error(function (response) {
        $scope.error = $translate.instant(response.message);
      });
    };
  }
]);
