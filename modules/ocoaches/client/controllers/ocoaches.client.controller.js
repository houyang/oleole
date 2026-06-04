'use strict';

// ocoach controller
angular.module('ocoaches').controller('OcoachesController', ['$scope', '$q', '$rootScope', '$stateParams', '$state', '$filter', '$translate', '$location', 'Authentication', 'MetaDataService', 'LocationService', 'CoreService', 'localStorageService', '$http', 'MyCoachProfile', 'Ocoaches',
  function ($scope, $q, $rootScope, $stateParams, $state, $filter, $translate, $location, Authentication, MetaDataService, LocationService, CoreService, localStorageService, $http, MyCoachProfile, Ocoaches) {
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.user = Authentication.user;
    $scope.CoreService = CoreService;
   
    var loadCoach = function(callback) {
      var onCoachLoad = function(ocoach) {
        $scope.ocoach = ocoach;
        if (callback) callback();
      };
      if ($stateParams.coachId) {
        Ocoaches.get({coachId: $stateParams.coachId}, onCoachLoad);
      } else {
        MyCoachProfile.get(onCoachLoad);
      }
    };

    var genQRCodePath = function(coachId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':'+ $location.port())) + $state.href('coaches.view', {coachId: coachId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;
    };

    $scope.viewCoach = function() {
      loadCoach(function() {
        genQRCodePath($scope.ocoach._id);
      });
    };

    $scope.isMyProfile = function() {
      if (!$scope.ocoach || !$scope.ocoach.user)
        return false;
      return $scope.user._id === $scope.ocoach.user._id;
    };

    $scope.loadEditForm = function() {
      $scope.isEditMode = true;
      loadCoach();
      
    };
    $scope.update = function(valid) {
      if (!valid) return;
      MyCoachProfile.update($scope.ocoach, function(ocoach) {
        $scope.ocoach = ocoach;
        $state.go('ocoaches.myProfile');
      }, function(errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.search = function() {
      
      var q = {};
      if ($stateParams.keywords)
        $scope.adv.keywords = $stateParams.keywords;
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      }
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function() {
          console.log('Page changed to: ' + $scope.pagination.currentPage);
          q.page = $scope.pagination.currentPage;
          Ocoaches.query(q, function(result) {
            $scope.coaches = result.data;  
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function(httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };
    $scope.cancel = function (){
      window.history.back();
    };
  }
]);
