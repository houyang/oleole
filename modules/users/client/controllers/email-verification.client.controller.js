'use strict';

angular.module('users').controller('EmailVerificationController', ['$scope', '$http', '$location', 'Authentication', '$stateParams',
    function($scope, $http, $location, Authentication, $stateParams) {
      $scope.confirm = function() {
        $http.post('/api/auth/verify-email/' + $stateParams.token, {}).
                then(function(response) {
                  if (Authentication.user) {
                    return $location.path('/');
                  }

                  return $location.path('/authentication/signin');
                }, function(response) {
                  return $location.path('/email-verification/invalid');
                });
      };
    }
]);
