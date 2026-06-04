'use strict';

angular.module('users').controller('EditProfileController', ['$scope', '$window', '$http', '$state', '$translate', 'Users', 'Authentication', 'LocationService', '$q',
  function ($scope, $window, $http, $state, $translate, Users, Authentication, LocationService, $q) {
    $scope.user = Authentication.user;

    $scope.initRoleEdit = function () {
      $scope.requireEmailVerified = false;
      $scope.roles = angular.copy(Authentication.user.roles);
    };
    $scope.init = function () {

    };

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.statesOfCountry = states;
      });
    };

    $scope.loadCities = function (country) {
      LocationService.stateListOfCountry(country).then(function (cities) {
        $scope.citiesOfCountry = cities;
      });
    };

    $scope.loadDistricts = function (country) {
      LocationService.stateListOfCountry(country).then(function (districts) {
        $scope.districtsOfCountry = districts;
      });
    };

    $scope.changeUserRole = function (oldRole) {

    };

    $scope.allNotification = {
      boolToStr: function (arg) {
        return arg ? 'enable' : 'disable';
      }
    };

    function deleteSenior() {

    }

    function deleteVolunteer() {

    }

    var executeSequentially = function (promiseFactories) {
      var result = $q.when();
      promiseFactories.forEach(function (promiseFactory) {
        result = result.then(promiseFactory);
      });
      return result;
    };

    $scope.updateUserRoles = function () {
      var promises = [],
          newRoles = _.difference($scope.roles, Authentication.user.roles),
          oldRoles = _.difference(Authentication.user.roles, $scope.roles);
      newRoles.forEach(function (role) {
        if ( (role === 'director' || role === 'manager') && !Authentication.user.isEmailVerified) {
          $scope.requireEmailVerified = true;
          return;
        }
      });
      if ($scope.requireEmailVerified)
        return;
      newRoles.forEach(function (role) {
         
        promises.push(function () {
          return $http.post('/api/users/me/roles', {role: role});
        });
      });
      oldRoles.forEach(function (role) {
        if (role === 'user')
          return;
        promises.push(function () {
          return $http.delete('/api/users/me/roles/' + role);
        });
      });
      executeSequentially(promises).then(function () {
        Authentication.user.roles = angular.copy($scope.roles);
        $scope.success = true;
      });
    };

    // Edit a user profile
    $scope.editUserProfile = function (isValid) {
      if (isValid) {
        $scope.success = $scope.error = null;

        var user = new Users($scope.user);

        user.$update(function (result) {

          $scope.infoMsg = 'iUserProfileSaved';
          Authentication.user = result;

        }, function (response) {
          $scope.error = response.message;
        });
      }
      else {
        $scope.submitted = true;
      }
    };
    $scope.cancel = function () {
      window.history.back();
    };
  }
]);
