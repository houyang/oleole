'use strict';

angular.module('otournaments').controller('OdivisionsController', ['$scope', '$filter', '$window', '$stateParams', '$state', '$location', '$translate', 'Authentication', 'Odivisions', 'Otournaments', 'TournamentConstants', 'TournamentDivisions', 'TournamentService','$http', 'OgameService', 'CoreService', 'CoreConstants',
  function($scope, $filter, $window, $stateParams, $state, $location, $translate, Authentication, Odivisions, Otournaments, TournamentConstants, TournamentDivisions, TournamentService, $http, OgameService, CoreService, CoreConstants) {
    $scope.TournamentConstants = TournamentConstants;
    $scope.authentication = Authentication;
    $scope.CoreService = CoreService;
    var setTournament = function(tournament){
      $scope.otournament = tournament;
      if ($scope.otournament.sponsors && $scope.otournament.sponsors.length > 0){
        $scope.sponsors = $scope.otournament.sponsors; 
      }
    };
    var setDivision = function(odivision) {
      $scope.odivision = odivision;
      setTournament(odivision.tournament);
      
    };
    var loadDivision = function (callback) {
      Odivisions.get({divisionId: $stateParams.divisionId}, function (odivision) {
        setDivision(odivision); 
        if (callback)
          callback(odivision);
      });
    };

    var loadTournament = function (callback) {
      Otournaments.get({tournamentId: $stateParams.tournamentId}, function (otournament) {
        setTournament(otournament); 
        if (callback)
          callback(otournament);
      });
    };

    $scope.viewDivision = function() {
      loadDivision();
    };

    $scope.findDivisionsByTournament = function() {
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          TournamentDivisions.query({tournamentId: $stateParams.tournamentId, page: $scope.pagination.currentPage}, function(result) {
            
            $scope.odivisions = result.data; 
            
            if ($scope.odivisions && $scope.odivisions.length > 0){
              setTournament($scope.odivisions[0].tournament);  
            }
            else{
              loadTournament();
            }
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function(response) {
            $scope.error = response.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    $scope.date = {};

    $scope.date.disabled = function(date, mode) {
      return false; //( mode === 'day' && ( date.getDay() === 0 || date.getDay() === 6 ) );
    };


    $scope.date.openDate = function($event) {
      $event.preventDefault();
      $event.stopPropagation();

      $scope.date.dateOpened = true;
    };

    $scope.date.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };
    $scope.date.dateFormat = 'yyyy-MM-dd';

    var minDate = new Date();
    minDate.setFullYear(minDate.getFullYear() - 65); 
    minDate = $filter('date')(minDate, $scope.date.dateFormat); 
    $scope.date.minDate = minDate; 
    
    var maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() - 5); 
    maxDate = $filter('date')(maxDate, $scope.date.dateFormat); 
    $scope.date.maxDate = maxDate; 
    $scope.newDivision = function() {
      loadTournament(function(){
            
        $scope.odivision = {
          genderCondition:'O',
          maxTeamNum:16,
          teamPlayerMaxNum:21,
          minDOB: $scope.date.minDate,
          maxDOB: $scope.date.maxDate,
          tournament: $scope.otournament._id};
      });
      
    };

    var preSave = function(odivision) {
      if (!odivision.groups || Array.isArray(odivision.groups)) {
        return; 
      }      
      odivision.groups = odivision.groups.split(',').map(function(group) {
        return group.trim();
      }).filter(function (group) {
        // check if empty string
        return group.length > 0;
      });      
    };

    $scope.create = function() { 
      var odivision = new TournamentDivisions($scope.odivision); console.log(odivision);
      preSave(odivision);
      odivision.$save({tournamentId: $stateParams.tournamentId}, function () {
        $state.go('otournaments.managedDivisions', {tournamentId: $scope.otournament._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.loadEditForm = function() {
      loadDivision(function(odivision) {
        //odivision.minDOB = moment(odivision.minDOB).format('YYYY-MM-DD');
        odivision.groups = odivision.groups.join(', ');
      });
    };

    $scope.update = function () {
      preSave($scope.odivision); 
      $scope.odivision.$update(function () {
        $state.go('otournaments.managedDivisions', {tournamentId: $scope.otournament._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    // Remove existing Division
    $scope.remove = function(odivision, index) { 
      
      var confirm = $window.confirm($translate.instant( 'qDeleteDivision')); 
      if(!confirm) {
        return;
      }

      var errorHandler = function(errorResponse) {
        if (errorResponse.data.errorCode === CoreConstants.errorCodes.DEPENDENTS_EXIST) {
          $scope.dependencyError = true;
          $scope.dependency = errorResponse.data.errorMeta;
          var model = $scope.dependency.model;
          if (model === 'OtournamentTeam') {
            model = 'tournament_participants';
          }
          $scope.dependencyErrorMessage = $translate.instant('following_dependency_error_detected') +
            ': ' + $translate.instant('dependency_error_' + model, {count: $scope.dependency.count});
        }
      };
      
      if (typeof index !== 'undefined') {
        return Odivisions.remove({divisionId: odivision._id}, function() {
          $scope.odivisions.splice(index, 1);
        }, errorHandler);
      }
       
     
      $scope.odivision.$remove(function() {
        $state.go('otournaments.divisions', {tournamentId: $scope.odivision.tournament._id || $scope.odivision.tournament});
      }, errorHandler);
    };
    
    
    
    $scope.loadDivisionGames = function () { 
       
      loadDivision();
      gamesByDivision($stateParams.divisionId);
    };
    $scope.isTournamentDirector = function (otournament){ 
      if (!$scope.authentication || !$scope.authentication.user)
        return false;
      return TournamentService.isTournamentDirector($scope.authentication.user, otournament); 
    };
    
    var gamesByDivision = function (divisionId) { 
      if (!divisionId) {
        $scope.error = 'iNoDivisionId';
        return;
      }
      var q = {divisionId: divisionId};
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          console.log(q);
          q.page = $scope.pagination.currentPage;
          OgameService.ByDivision.get(q, function (result) {
            $scope.ogames = result.data;
            console.log(result.data);

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    $scope.loadDivisionIdGames = function () { 
      loadDivision();
      gamesByDivision($stateParams.divisionId);
    };
    
    $scope.cancel = function (){
      window.history.back();
    };
  }
]);
