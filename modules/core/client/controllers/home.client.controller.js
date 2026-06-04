'use strict';

angular.module('core').controller('HomeController', ['$scope','$http', 'Authentication','Statistics', 'CoreService',
	function($scope, $http, Authentication, Statistics, CoreService) {
  // This provides Authentication context.
  $scope.authentication = Authentication;
  $scope.siteData = {};
  $scope.topItemHeight = 300;
  $scope.smallDevice = CoreService.isSmallScreen();

  var getPromotedItems = function() {
    if ($scope.smallDevice){
      $scope.topItemHeight = 240;
    }
    $http.get('/client-data/promoted-items.json',{})
        .success(function(response) {
          $scope.promotedItems = response;
        }).catch(function(err) {
          $scope.error = err.data.message;
        });
  };

  $scope.initHome = function() {
    $scope.siteData = {
      gameCount: 0,
      teamCount: 0,
      tournamentCount: 0,
      playerCount: 0,
      coachCount: 0,
      refereeCount: 0,
      goalCount: 0,
      yellowCount: 0,
      redCount:0,
      clubCount:0
    };

    Statistics.get().$promise.then(function(statistics) {
      $scope.siteData.gameCount = statistics.gameCount || 0;
      $scope.siteData.teamCount = statistics.teamCount || 0;
      $scope.siteData.tournamentCount = statistics.tournamentCount || 0;
      $scope.siteData.playerCount = statistics.playerCount || 0;
      $scope.siteData.coachCount = statistics.coachCount || 0;
      $scope.siteData.refereeCount = statistics.refereeCount || 0;
      $scope.siteData.goalCount = statistics.goalCount || 0;
      $scope.siteData.yellowCount = statistics.yellowCount || 0;
      $scope.siteData.redCount = statistics.redCount || 0;
      $scope.siteData.clubCount = statistics.clubCount || 0;
    });

    getPromotedItems();

  };
	}
]);
