'use strict';

angular.module('users').controller('ChangePasswordController', ['$scope', '$http', '$location', '$translate', 'Users', 'Authentication', '$window',
	function($scope, $http, $location, $translate, Users, Authentication, $window) {
  $scope.user = Authentication.user;

  // Change user password
  $scope.changeUserPassword = function() {
    $scope.success = $scope.error = null;

    $http.post('/api/users/password', $scope.passwordDetails).success(function(response) {
      // If successful show success message and clear form
      $scope.success = true;
      $scope.passwordDetails = null;
    }).error(function(response) {
      $scope.error = response.message;
    });
  };

  $scope.cancelChangePassword = function() {
    $window.history.back();
  };
	}
]);
