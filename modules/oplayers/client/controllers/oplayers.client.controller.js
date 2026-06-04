'use strict';

// oplayer controller
angular.module('oplayers').controller('OplayersController', ['$scope', '$q', '$rootScope', '$stateParams', '$state', '$filter', '$translate', '$location', 'Authentication', 'MetaDataService', 'LocationService', 'CoreService', 'localStorageService', '$http', 'MyPlayerProfile', 'Oplayers', 'PlayerConstants','OPlayerService',
  function ($scope, $q, $rootScope, $stateParams, $state, $filter, $translate, $location, Authentication, MetaDataService, LocationService, CoreService, localStorageService, $http, MyPlayerProfile, Oplayers, PlayerConstants, OPlayerService) {
    $scope.authentication = Authentication;
    $scope.user = Authentication.user;
    $scope.adv = {};
    $scope.CoreService = CoreService;

    $scope.playerPositions = PlayerConstants.playerPositions;

    var loadPlayer = function(callback) {
      var onPlayerLoad = function(oplayer) {
        $scope.oplayer = oplayer;
        if (callback) callback();
      };
      if ($stateParams.playerId) {
        Oplayers.get({playerId: $stateParams.playerId}, onPlayerLoad);
      } 
      else if ($stateParams.userId) {
        OPlayerService.ByUser.get({playerUserId: $stateParams.userId}, onPlayerLoad);
         
      } else {
        MyPlayerProfile.get(onPlayerLoad);
      }
    };

    var genQRCodePath = function(playerId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':'+ $location.port())) + $state.href('oplayers.view', {playerId: playerId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;
    };

    $scope.viewPlayer = function() {
      loadPlayer(function() {
        genQRCodePath($scope.oplayer._id);
      });
    };

    $scope.isMyProfile = function() {
      if (!$scope.oplayer || !$scope.oplayer.user)
        return false;
      return $scope.user._id === $scope.oplayer.user._id;
    };

    $scope.loadEditForm = function() {
      $scope.isEditMode = true;
      loadPlayer();
      $scope.playerPositionsArray = Object.keys($scope.playerPositions).map(function(position) {
        return {code: position, name: $scope.playerPositions[position], selected: false};
      });
      $scope.newExp = {
        positions: []
      };
    };

    $scope.showAddExperience = function() {
      $scope.isAddExperienceMode = true;
      $scope.newExp = {
        positions: []
      };
    };

    $scope.hideAddExperience = function() {
      $scope.isAddExperienceMode = false;
    };

    $scope.addExperience = function() { 
      if(!$scope.newExp.startDate) {
        $scope.error = 'oplayer.experience.startDate.required';
        return;
      }

      if(!$scope.newExp.endDate) {
        $scope.error = 'oplayer.experience.endDate.required';
        return;
      }

      /*if(!$scope.newExp.teamName) {
        $scope.error = 'oplayer.experience.teamName.required';
        return;
      }

      if(!$scope.newExp.clubName) {
        $scope.error = 'oplayer.experience.clubName.required';
        return;
      }*/

      if(!$scope.newExp.positions) {
        $scope.error = 'oplayer.experience.positions.required';
        return;
      }

      if(!$scope.oplayer.experiences) {
        $scope.oplayer.experiences = [];
      } 
      $scope.oplayer.experiences.push({
        startDate: $scope.newExp.startDate,
        endDate: $scope.newExp.endDate,
        teamName: $scope.newExp.teamName,
        clubName: $scope.newExp.clubName,
        playerLevel: $scope.newExp.playerLevel,
        description: $scope.newExp.description,
        positions: Object.keys($scope.newExp.positions).map(function(i) {
          return $scope.newExp.positions[i].code;
        })
      });
      $scope.isAddExperienceMode = false; 
    };

    $scope.removeExperience = function($index) {
      if(!$scope.oplayer.experiences) {
        return;
      }
      $scope.oplayer.experiences.splice($index, 1);
    };

    $scope.date = {};

    $scope.date.disabled = function(date, mode) {
      return false; //( mode === 'day' && ( date.getDay() === 0 || date.getDay() === 6 ) );
    };
    $scope.date.toggleMin = function() {
      $scope.minDate = $scope.date.minDate ? null : new Date(2000, 1, 1);

    };
    $scope.date.toggleMin();
    $scope.date.toggleMax = function() {
      $scope.date.maxDate = $scope.date.maxDate ? null : new Date();
      //$scope.maxDate.setFullYear($scope.maxDate.getFullYear() - 14);

    };
    $scope.date.toggleMax();


    $scope.date.openStart = function($event) {
      $event.preventDefault();
      $event.stopPropagation();

      $scope.date.openedStart = true;
    };
    $scope.date.openEnd = function($event) {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.date.openedEnd = true;
    };

    $scope.date.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };
    $scope.date.dateFormat = 'yyyy-MM-dd';

    $scope.update = function(valid) {
      if (!valid) return;
      MyPlayerProfile.update($scope.oplayer, function(oplayer) {
        $scope.oplayer = oplayer;
        $state.go('oplayers.myProfile');
      }, function(errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.search = function() {
      var q = {};
      if ($stateParams.keywords) {
        $scope.adv.keywords = $stateParams.keywords;
      }
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      } 
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function() { 
          q.page = $scope.pagination.currentPage;
          Oplayers.query(q, function(result) {
            $scope.oplayers = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function(httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };

      $scope.pagination.pageChanged();
    };
  }
]);
