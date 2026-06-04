'use strict';

// oreferee controller
angular.module('oreferees').controller('OrefereesController', ['$scope', '$q', '$rootScope', '$stateParams', '$state', '$filter', '$translate', '$location', 'Authentication', 'MetaDataService', 'LocationService', 'CoreService', 'localStorageService', '$http', 'MyRefereeProfile', 'Oreferees',
  function ($scope, $q, $rootScope, $stateParams, $state, $filter, $translate, $location, Authentication, MetaDataService, LocationService, CoreService, localStorageService, $http, MyRefereeProfile, Oreferees) {
    $scope.authentication = Authentication;
    $scope.user = Authentication.user;
    $scope.adv = {};
    $scope.CoreService = CoreService;
   
    var loadReferee = function(callback) {
      var onRefereeLoad = function(oreferee) {
        $scope.oreferee = oreferee;
        if (callback) callback();
      };
      if ($stateParams.refereeId) {
        Oreferees.get({refereeId: $stateParams.refereeId}, onRefereeLoad);
      } else {
        MyRefereeProfile.get(onRefereeLoad);
      }
    };

    var genQRCodePath = function(refereeId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':'+ $location.port())) + $state.href('oreferees.view', {refereeId: refereeId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;
    };

    $scope.viewReferee = function() {
      loadReferee(function() {
        genQRCodePath($scope.oreferee._id);
      });
    };

    $scope.isMyProfile = function() {
      if (!$scope.oreferee || !$scope.oreferee.user)
        return false;
      return $scope.user._id === $scope.oreferee.user._id;
    };

    $scope.loadEditForm = function() {
      $scope.isEditMode = true;
      loadReferee();
      
    };
    $scope.update = function(valid) {
      if (!valid) return;
      MyRefereeProfile.update($scope.oreferee, function(oreferee) {
        $scope.oreferee = oreferee;
        $state.go('oreferees.myProfile');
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
          q.page = $scope.pagination.currentPage;
          Oreferees.query(q, function(result) {
            $scope.oreferees = result.data;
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
