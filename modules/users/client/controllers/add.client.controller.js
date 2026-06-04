'use strict';

angular.module('users').controller('UserAddController', ['$scope', '$http', '$location', '$translateAdv', 'Authentication', '$q', '$stateParams',
    function($scope, $http, $location, $translateAdv, Authentication, $q, $stateParams) {
      $scope.authentication = Authentication;
      $scope.targetType = $stateParams.targetType;
      $scope.target = $stateParams.target;
      $scope.modelOptions = {
        updateOn: 'blur'
      };

      $scope.submit = function(isValid) {

        $scope.result = null;

        if (!isValid) {
          return;
        }

        $http.post('/api/users', {targetType: $stateParams.targetType, target: $stateParams.target, users: [$scope.credentials]})
                .then(function(response) {
                  $scope.result = response.data[0];
                  if ($scope.result.valid) {
                    $scope.credentials = {};
                  }
                });
      };

    }]);
