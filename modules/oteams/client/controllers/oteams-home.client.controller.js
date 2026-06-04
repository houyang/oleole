'use strict';

angular.module('oteams').controller('OteamsHomeController', ['$scope', '$stateParams', '$state', '$location', '$translate', 'Authentication', 'Oteams',
  function($scope, $stateParams, $state, $location, $translate, Authentication, Oteams) {
    $scope.authentication = Authentication;
    $scope.adv = {};

    $scope.initTeamHomePage = function() {
      $scope.oteam = window.oteam;
      $scope.coverImageLinks = [];
      $scope.oteam.coverImageLinks.forEach(function(coverImageLink){
        if(coverImageLink){
          $scope.coverImageLinks.push(coverImageLink);
        }
      });
      genQRCodePath($scope.oteam._id);
    };

    var genQRCodePath = function (teamId) {
      var url = $location.absUrl();
      //'http://' + $location.host() +
      //  ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('otournaments.profile', {tournamentId: tournamentId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url; 
    };
  }
]);
