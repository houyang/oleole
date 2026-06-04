'use strict';

angular.module('users').controller('ChangeProfilePictureController', ['$scope', '$timeout', '$window', 'Authentication', '$translate',
	function($scope, $timeout, $window, Authentication, $translate) {
  $scope.user = Authentication.user;
  $scope.imageURL = $scope.user.imagePath.medium;
  
	}
]);
