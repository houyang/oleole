'use strict';

angular.module('otournaments').controller('OtournamentsHomeController', ['$scope', '$stateParams', '$state', '$location', '$translate', 'Authentication', 'Otournaments', 'TournamentConstants', 'DirectedTournaments', 'TournamentService', 'Sponsors', 'LocationService', 'CoreService','OgameService', 'EdocService', 'Oreferees', 'Odivisions', '$window',
  function($scope, $stateParams, $state, $location, $translate, Authentication, Otournaments, TournamentConstants, DirectedTournaments, TournamentService, Sponsors, LocationService, CoreService, OgameService, EdocService, Oreferees, Odivisions, $window) {
    $scope.TournamentConstants = TournamentConstants;
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.CoreService = CoreService;

    $scope.initTournamentHomePage = function() {
      $scope.otournament = window.otournament; 
      genQRCodePath($scope.otournament._id);
    };

    var genQRCodePath = function (tournamentId) {
      var url = $location.absUrl();
      //'http://' + $location.host() +
      //  ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('otournaments.profile', {tournamentId: tournamentId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;

    };

  }
]);
