'use strict';

angular.module('users').controller('BulkAddController', ['$scope', '$http', '$location', '$translate', 'Authentication', '$q', '$stateParams',
    function($scope, $http, $location, $translate, Authentication, $q, $stateParams) {
      $scope.authentication = Authentication;
      $scope.csvContent = '';
      $scope.columns = [];
      $scope.targetType = $stateParams.targetType;
      $scope.target = $stateParams.target;
      $scope.bulkType = 'addNew';

      $scope.submit = function() {

        $scope.results = null;
        $scope.error = null;

        if (!$scope.csvContent.length) {
          $scope.error = $translate.instant('enter_all_fields');
          return;
        }

        var result = Papa.parse($scope.csvContent);
        if (result.errors.length) {
          $scope.error = $translate.instant('csv.' + result.errors[0].code);
          return;
        }

        var users = result.data.map(function(row) {
          return row.map(function(field) {
            return field.trim();
          });
        });

        $http.post(
          '/api/users',
          angular.extend(
            {targetType: $stateParams.targetType, target: $stateParams.target, users: users, bulkType: $scope.bulkType},
            $location.search()
          )
        ).then(function(response) {
          $scope.results = response.data;
        });
      };
      $scope.cancel = function (){
        window.history.back();
      };
    }]);
