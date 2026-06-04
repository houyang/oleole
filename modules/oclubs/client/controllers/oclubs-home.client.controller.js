'use strict';

angular.module('oclubs').controller('OclubsHomeController', ['$scope', '$stateParams', '$state', '$location', '$translate', 'Authentication', 'Oclubs',
  function($scope, $stateParams, $state, $location, $translate, Authentication, Oclubs) {
    $scope.authentication = Authentication;
    $scope.adv = {};

    $scope.initClubHomePage = function() {
      $scope.oclub = window.oclub;
      genQRCodePath($scope.oclub._id);
    };

    var genQRCodePath = function (clubId) {
      var url = 'http://' + $location.host() +
          ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('oclubs.view', {clubId: clubId});
      $scope.qrCodePath = '/api/barcode?bcText=' + $location.absUrl();
    };
  }
]);
