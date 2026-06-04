'use strict';

angular.module('otournaments').controller('OtournamentTeamController', ['$scope', '$stateParams', '$state', '$location', '$filter', '$translate', 'Authentication', '$http', 'Oteams', 'Odivisions', 'DivisionTeams', 'TournamentTeams', 'ParticipatingTournaments', 'TournamentParticipations', 'TournamentTeamService', 'TournamentConstants', 'OtournamentTeamConstants', 'ParticipationCaptains', 'Otournaments', 'Oplayers', 'TournamentDivisions', 'TournamentPlayers', 'TournamentTeamPlayers', 'TeamTournamentPlayers', 'TournamentService', 'PlayerParticipations','TournamentSignedPlayers', 'OteamService', 'Users', 'CoreService', 'OtmemberService',
  function($scope, $stateParams, $state, $location, $filter, $translate, Authentication, $http, Oteams, Odivisions, DivisionTeams, TournamentTeams, ParticipatingTournaments, TournamentParticipations, TournamentTeamService, TournamentConstants, OtournamentTeamConstants, ParticipationCaptains, Otournaments, Oplayers, TournamentDivisions, TournamentPlayers, TournamentTeamPlayers, TeamTournamentPlayers, TournamentService, PlayerParticipations, TournamentSignedPlayers, OteamService, Users, CoreService, OtmemberService) {
    $scope.authentication = Authentication;
    $scope.OtournamentTeamConstants = OtournamentTeamConstants;
    $scope.TournamentConstants = TournamentConstants;
    $scope.statuses = OtournamentTeamConstants.statusDisplay;
    $scope.CoreService = CoreService;
    $scope.viewMode = 'grid';
    $scope.sortType = 'team.name';  
    $scope.sortReverse = false;   
    $scope.filterKeyword = '';  
    $scope.adv = {};
    $scope.colsPerPage = 2;
    $scope.rowsPerPage = 2;
    $scope.playerCardOption = {
      showDob:true,
      showID:true
    };
    $scope.dt = {};
    $scope.dt.enableTime = false;
    $scope.dt.dateFormat = 'yyyy-MM-dd';
    $scope.dt.disabled = function (date, mode) {
      return false;
    };
    $scope.dt.toggleMax = function () {
      var maxDate = new Date();
      
      maxDate.setFullYear(maxDate.getFullYear() - 7);
      
      maxDate = $filter('date')(maxDate, $scope.dt.dateFormat);
      $scope.dt.maxDate = maxDate;
    };

    $scope.dt.toggleMin = function () {
      var minDate = new Date();
      minDate.setFullYear(minDate.getFullYear() - 150);
      minDate = $filter('date')(minDate, $scope.dt.dateFormat);
      $scope.dt.minDate = minDate;
    };
    $scope.dt.toggleMax();
    $scope.dt.toggleMin();

    $scope.dt.openDatePicker = function ($event) {
      $event.preventDefault();
      $event.stopPropagation();
      
      

      $scope.dt.datePickerOpened = true;
    };

    $scope.dt.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };
    
    $scope.genPlayerUserQRCodePath = function(userId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':'+ $location.port())) + $state.href('oplayers.viewbyUserId', {userId: userId});
      return '/api/barcode?bcText=' + url;
    };  
    var loadTournament = function (callback) {
      Otournaments.get({tournamentId: $stateParams.tournamentId}, function (otournament) {
        $scope.otournament = otournament; 
        if ($scope.otournament.sponsors && $scope.otournament.sponsors.length > 0){
          $scope.sponsors = $scope.otournament.sponsors; 
        }
        
        // genQRCodePath($scope.otournament._id);
        if (callback)
          callback(otournament);
      });
    };

    var loadTeam = function (callback) {
      var onTeamLoad = function (oteam) {
        $scope.oteam = oteam; 
        if (callback)
          callback(oteam);
      };
      if ($stateParams.teamId) {
        Oteams.get({teamId: $stateParams.teamId}, onTeamLoad);
      }
    };

    var loadDivision = function(callback) {
      var onLoad = function (odivision) {
        $scope.odivision = odivision;
        if(odivision && !$scope.otournament){
          $scope.otournament = odivision.tournament;
        }
     
        if (callback)
          callback(odivision);
      };
      if ($stateParams.divisionId) {
        Odivisions.get({divisionId: $stateParams.divisionId}, onLoad);
      }
    };
    $scope.getCurrentTournamentId = function(){
      
      var tournamentId = $stateParams.tournamentId;
      if(!tournamentId && $scope.otournament)
        return $scope.otournament._id;
    };
    
    $scope.isTeamManager = function (oteam) { 
      return Authentication.isTeamManager(oteam);  
    }; 
    
    $scope.isTournamentDirector = function (otournament){ 
      return Authentication.isTournamentDirector(otournament);
       
    };
    var loadTournamentParticipation = function (callback) {
      var onLoad = function (tournamentParticipation) {
        $scope.tournamentParticipation = tournamentParticipation;
        if (callback)
          callback(tournamentParticipation);
      };
      if ($stateParams.tournamentParticipationId) {
        TournamentParticipations.get({tournamentParticipationId: $stateParams.tournamentParticipationId}, onLoad);
      }
    };

    $scope.findTeamParticipatingTournaments = function() {
      if (!$stateParams.teamId) {
        $scope.error = 'iNoTeam';
        return;
      }
      loadTeam();
      var q = {teamId: $stateParams.teamId};
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          ParticipatingTournaments.query(q, function(result){
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.tournamentParticipations = result.data;
          }, function(err) {
            $scope.error = err.data.message;
          });
        }
      };

      $scope.pagination.pageChanged();

      $scope.otournamentTeam = {};
    };

    $scope.findDivisionParticipants = function() {
      loadDivision();
      var q = {divisionId: $stateParams.divisionId};
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          DivisionTeams.query(q, function(result){
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.tournamentParticipations = result.data;
          }, function(err) {
            $scope.error = err.data.message;
          });
        }
      };

      $scope.pagination.pageChanged();
    };

    $scope.findTeamInDivision = function(teamId, divisionId) {
      DivisionTeams.get({divisionId: divisionId, teamId: teamId}, function(tournamentParticipation) {
        $scope.tournamentParticipation = tournamentParticipation;
      }, function(err) {
        $scope.error = err.data.message;
      });
    };

    $scope.findTeamInTournament = function(teamId, tournamentId) {
      TournamentTeamService.ByTournamentTeam.get({tournamentId: tournamentId, teamId: teamId}, function(tournamentParticipation) {
        $scope.tournamentParticipation = tournamentParticipation;
        if ($scope.tournamentParticipation){
          $scope.otournament = $scope.tournamentParticipation.tournament;
          $scope.oteam = $scope.tournamentParticipation.team;
          $scope.odivision = $scope.tournamentParticipation.division;
        }
      }, function(err) {
        $scope.error = err.data.message;
      });
    }; 
    $scope.approveParticipation = function(tournamentParticipationId, index) {
       
      TournamentTeamService.acceptApplication(tournamentParticipationId)
        .then(function(response) { 
          var tournamentTeams = null;
          if ($scope.tournamentParticipations) tournamentTeams =$scope.tournamentParticipations;
          if ($scope.otournamentTeams) tournamentTeams = $scope.otournamentTeams;
          tournamentTeams.forEach(function(tournamentTeam){
            if (tournamentTeam._id === tournamentParticipationId){
              tournamentTeam.status = OtournamentTeamConstants.STATUS_ACTIVE;
            }
            
          }); 
          $scope.msg = $translate.instant('iTeamAccepted', {team: response.data.team.name});
          
        });
    };

    var remove = function(tournamentParticipationId, index) {
       
      TournamentParticipations.remove({ tournamentParticipationId: tournamentParticipationId}, function() {
         
        var rejectedIndex = -1;
        var i = -1;
        var removedTeamApplication = null;
        var tournamentTeams = null;
        if ($scope.tournamentParticipations) tournamentTeams =$scope.tournamentParticipations;
        if ($scope.otournamentTeams) tournamentTeams = $scope.otournamentTeams;
        tournamentTeams.forEach(function(tournamentTeam){
            i++;
            if (tournamentTeam._id === tournamentParticipationId){
              removedTeamApplication = tournamentTeams[i];
              rejectedIndex = i;
            }
            
          }); 
        if ($scope.tournamentParticipations){ 
          $scope.tournamentParticipations.splice(rejectedIndex, 1);
        }
        if ($scope.otournamentTeams){ 
          $scope.otournamentTeams.splice(rejectedIndex, 1);
          
        } 
        $scope.msg = $translate.instant('iTeamRejected', {team: removedTeamApplication.team.name});
          
      });
    };

    $scope.rejectParticipation = remove;
    $scope.cancelApplication = remove;


    var _loadTournamentTeams = function (options) {
      if (!$stateParams.tournamentId ) {
        $scope.error = 'iNoTournament';
        return;
      }
      var q = {};  
      q.tournamentId = $stateParams.tournamentId;
      if(options && options.sort) {
        q.sort = options.sort;
      }
      q.limit = 64;   
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          TournamentTeams.get(q, function (result) {
            $scope.otournamentTeams = result.data;
            if ($scope.otournamentTeams && $scope.otournamentTeams.length > 0){
              $scope.otournament = $scope.otournamentTeams[0].tournament;
              if (!$stateParams.divisionId) {
                $scope.odivision = $scope.otournamentTeams[0].division;
              }
              if ($scope.otournament.sponsors && $scope.otournament.sponsors.length > 0){
                $scope.sponsors = $scope.otournament.sponsors; 
              }
              
            }
            else{
              loadTournament();
              
            }
            var oteams = [];
            for (var i = 0; i < $scope.otournamentTeams.length; i++){
              oteams.push($scope.otournamentTeams[i].team);
            }
            $scope.oteams = oteams; 
            
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged(); 

    };
    
    var _loadDivisionTeams = function () { 
      if (!$stateParams.divisionId) {
        $scope.error = 'iNoDivision';
        return;
      }
      var q = {}; 
      q.divisionId = $stateParams.divisionId;
      q.limit = 32;   
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          TournamentTeamService.ByDivision.get(q, function (result) {
            $scope.otournamentTeams = result.data;
            
            if ($scope.otournamentTeams && $scope.otournamentTeams.length > 0){
              $scope.otournament = $scope.otournamentTeams[0].tournament;
              $scope.odivision = $scope.otournamentTeams[0].division;
              if ($scope.otournament.sponsors && $scope.otournament.sponsors.length > 0){
                $scope.sponsors = $scope.otournament.sponsors; 
              } 
                
            }
            else{
              loadDivision();
            }
            
            var oteams = [];
            for (var i = 0; i < $scope.otournamentTeams.length; i++){
              var oteam = $scope.otournamentTeams[i].team;
              oteam.participation = $scope.otournamentTeams[i];
              oteams.push(oteam);
            }
            $scope.oteams = oteams; 

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged(); 

    };
    
    
    $scope.teamsByDivision = function () {
      if (!$stateParams.divisionId) {
        $scope.error = 'iNoDivision';
        return;
      }
      _loadDivisionTeams();
    };

    $scope.standings = {selectedDivision:'', selectedField:'goalCount'};

    $scope.searchTournamentDivisions = function(text) {
      var q = {};
      var tournamentId = $stateParams.tournamentId;
      q.tournamentId = tournamentId;
      if(text) {
        q.keywords = text;
      }

      TournamentDivisions.query(q, function (resources) {
        $scope.odivisions = resources.data;
        if($scope.odivisions.length) {
          $scope.standings.selectedDivision = $scope.odivisions[0]._id;
        }

      });
    };

    $scope.$watch('standings.selectedDivision', function(prevVal, curVal) {
      $stateParams.divisionId = $scope.standings.selectedDivision;
      $scope.divisionId = $scope.standings.selectedDivision;
      if($state.is('otournaments.standings')) {
        $scope.tournamentTeamStandings();
      }
      if($state.is('otournaments.playerStandings')) {
        $scope.tournamentPlayerStandings();
      }

    });
    
    $scope.selectFields = {goalCount: 'goalCount', redCount: 'redCount', yellowCount: 'yellowCount'};
    $scope.standings.selectedField = 'goalCount';

    $scope.playerStandingsFieldChanged = function() {
      $scope.tournamentPlayerStandings();
    };

    $scope.tournamentTeamStandings = function(divisionId) {
       
      if(divisionId) {
        $stateParams.divisionId = divisionId;
      }
      if (!$stateParams.divisionId) {
        $scope.error = 'iNoDivision';
        return;
      }
      var q = {}; 
      q.divisionId = $stateParams.divisionId;  
      TournamentTeamService.StandingsByDivision.get(q, function (result) {
        $scope.otournamentTeams = result.data;
        loadDivision();
      }, function (httpErrorResponse) {
        $scope.error = httpErrorResponse.message;
      }); 
 
      $scope.tournamentTeamGroupStandings($stateParams.divisionId);
      
      $scope.sortType = 'rank';
    };   
    $scope.tournamentTeamGroupStandings = function(divisionId) {
      var q = {divisionId: divisionId};
      TournamentTeamService.GroupStandingsByDivision.get(q, function (result) {
            $scope.groupStandings = result.data;
             
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
    }; 

    $scope.tournamentPlayerStandings = function() { 
      
      $scope.findTournamentPlayers(); 
      $scope.sortType = $scope.standings.selectedField;
      $scope.sortReverse = true;
    };
    
    $scope.teamsByTournament = function (editMode) { 
      if (!$stateParams.tournamentId && !$stateParams.divisionId) {
        $scope.error = 'iNoTournament';
        return;
      }
      $scope.editMode = editMode;
      
      $scope.sortType = 'team.name'; 
         
      var q = {}; 
      if ($stateParams.divisionId) {
        _loadDivisionTeams();
      }
      else {
        $scope.hideDivision = true;
      }
      var query = {};
      if($state.is('otournaments.standings')) {
        query.sort = 'score';
      }
      if ($stateParams.tournamentId) _loadTournamentTeams(query);

    };
    
    $scope.searchOtournaments = function(text) {
      if (!text.length) return;

      Otournaments.query({keywords: text}, function (resources) {
        $scope.otournaments = resources.data;
      });
    };

    $scope.divisionsByTournamentId = function(text) {
      var q = {};
      if (!$scope.otournamentTeam || !$scope.otournamentTeam.tournamentId) {
        $scope.error = 'iNoTournament';
        return;
      }
      var tournamentId = $stateParams.tournamentId;
      if ($scope.otournamentTeam && $scope.otournamentTeam.tournament) {
        tournamentId = $scope.otournamentTeam.tournament;
      }
      q.tournamentId = tournamentId;
      if(text) {
        q.keywords = text;
      }

      TournamentDivisions.query(q, function (resources) {
        $scope.odivisions = resources.data; 
        if ($scope.otournamentTeam && !$scope.otournamentTeam.divison && $scope.odivisions && $scope.odivisions.length > 0){
          $scope.otournamentTeam.divison = $scope.odivisions[0]._id;
           
        }
      });
    };
    
    var loadDivisionsByTournament = function(tournamentId, cb) { 
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          TournamentDivisions.query({tournamentId: tournamentId, page: $scope.pagination.currentPage, limit:100}, function(result) {
            $scope.odivisions = result.data;
            if (cb)
              cb($scope.odivisions);
            
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function(response) {
            $scope.error = response.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    }; 
    $scope.findDivisionsByTournament = function() { 
      return loadDivisionsByTournament($stateParams.tournamentId);
       
    };
    
    $scope.initApply = function() {
       
      if (!$scope.authentication.user){
        return;
      }
      var players = [];
      /*if ($scope.authentication.user.roles.indexOf('player') >= 0){
        players.push($scope.authentication.user._id);
      }*/
      
      $scope.otournamentTeam ={
        managers: [$scope.authentication.user], 
        coaches: [], 
        players: players};
      if ($scope.odivision) {
        $scope.otournamentTeam.division = $scope.odivision;
      }
      if ($stateParams.divisionId){
        $scope.otournamentTeam.division = $stateParams.divisionId;
      }
      if ($stateParams.tournamentId){
        $scope.otournamentTeam.tournament = $stateParams.tournamentId;
      }
      if ($stateParams.teamId){
        $scope.otournamentTeam.team = $stateParams.teamId;
        $scope.otournamentTeam.oteam = $stateParams.teamId; //backedn use oteam: TODO change
      }
      loadTournament();
      
      //get the divsions of the tournament
      TournamentDivisions.query({tournamentId: $stateParams.tournamentId, page: 1, limit: 100}, function(result) {
        $scope.odivisions = result.data;  
        if ($scope.odivisions && $scope.odivisions.length > 0){ 
          $scope.otournamentTeam.division = $scope.odivisions[0]._id;
          $scope.odivision = $scope.odivisions[0];
        }
         
      }, function(response) {
        $scope.error = response.message;
      });
      //get tht teams managed
      OteamService.ByManager.get({managerUserId: $scope.authentication.user._id}, function (result) {
           
        $scope.oteams = result.data; 
        if ($stateParams.teamId){
          $scope.otournamentTeam.team = $stateParams.teamId;
          for (var i = 0; i < $scope.oteams.length; i++){
            if ($scope.oteams[i]._id === $stateParams.teamId)
              $scope.oteam = $scope.oteams[i]; 
          }
        }
        else {
          if ($scope.oteams && $scope.oteams.length > 0){
            $scope.otournamentTeam.team = $scope.oteams[0]._id;
            $scope.otournamentTeam.oteam = $scope.oteams[0]._id;//to make backend working TODO
            $scope.oteam = $scope.oteams[0];  
          }
        } 
        $scope.otournamentTeam.managers = $scope.oteam.managers.slice(0);
        $scope.otournamentTeam.coaches = $scope.oteam.coaches.slice(0);
        
      }, function (httpErrorResponse) {
        $scope.error = httpErrorResponse.message;
      }); 
    };
    
    $scope.applyToDivision = function(isValid) {
      if (!$scope.otournamentTeam.managers || $scope.otournamentTeam.managers.length === 0){
        $scope.errMsg = 'eInvalidData';
        return;
      }
      if (!isValid) {
        $scope.errMsg = 'eInvalidData';
        return;
      }

      if($scope.otournament.agreementLink) {
        $scope.agreeError = !$scope.otournamentTeam.agree;
      } else {
        $scope.agreeError = false;
      }

      if($scope.otournament.liabilityRelease === TournamentConstants.TEAM_RELEASE) {
        $scope.liabilityError = !$scope.otournamentTeam.acceptLiability;
      } else {
        $scope.liabilityError = false;
      }

      if ($scope.agreeError || $scope.liabilityError) return;
      
      var tournamentTeam = new DivisionTeams($scope.otournamentTeam);
      
      var divisionId = $scope.odivision;
      if ($scope.odivision && $scope.odivision._id){
        divisionId = $scope.odivision._id;
      }
      tournamentTeam.$save({divisionId: divisionId}, function () {
        
        
        $scope.msg = $translate.instant('appliedToTournament');
        $scope.error = null;
        // reload participating tournaments
        if ($scope.pagination)
          $scope.pagination.pageChanged();
      }, function (errorResponse) {
        console.log(errorResponse);
        $scope.error = errorResponse.data.message;
        $scope.msg = null;
      });
    };

    var searchUsers = function(text, prop, role) {
      if (!text.length) {
        $scope[prop] = [];
        return;
      }

      Users.query({keywords: text, role: role}, function (resources) {
        // if multiple inputs allowed
        // we need check if the option is already selected
        resources.data.forEach(function (resource) {
          if ($scope.otournamentTeam[prop].indexOf(resource._id) > -1)
            return;

          $scope[prop].push(resource);
        });
      });
    };


    $scope.searchManagers = function (text) {
      searchUsers(text, 'managers', 'manager');
    };

    $scope.searchCoaches = function (text) {
      searchUsers(text, 'coaches', 'coach');
    };

    $scope.searchPlayers = function (text) {
      searchUsers(text, 'players', 'player');
    };
    
    $scope.isAgeValid = function(dob, odivision) {
      if (!odivision.maxDOB && !odivision.minDOB) 
        return true;
      if (!dob) return false;
      var birthday = new Date(dob); 
    
      if (odivision.minDOB) {
        var minDate = new Date(odivision.minDOB);
        if (birthday.getTime() <= minDate.getTime() - 86400000 )
          return false;
      }
      if (odivision.maxDOB) {
        var maxDate = new Date(odivision.maxDOB);
        if (birthday.getTime() >= maxDate.getTime() + 86400000 )
          return false;
      }
      return true;  
    };
    $scope.getPagedPlayers = function(tournamentPlayers, colsPerPage, rowsPerPage) {
      var pagedPlayers = [];
      var onePagePlayers = [];
      for (var i = 0; i < tournamentPlayers.length; i++){
        if ( i % (colsPerPage * rowsPerPage) === 0){
          onePagePlayers = [];
          pagedPlayers.push(onePagePlayers);
        }
        onePagePlayers.push(tournamentPlayers[i]);
      } 
      return pagedPlayers;
    };
    
    $scope.findTournamentTeamParticipatingPlayers = function() {
      var q;
      $scope.sortType = 'tournamentPlayer.displayName'; 
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.limit = 64;
          q.page = $scope.pagination.currentPage;
          TournamentTeamPlayers.query(q, function (result) {
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.tournamentPlayers = result.data;
            $scope.pagedPlayers = $scope.getPagedPlayers($scope.tournamentPlayers, $scope.colsPerPage, $scope.rowsPerPage);
            
          }, function (err) {
            $scope.error = err.data.message;
          });
        }
      };
      loadTournamentParticipation(function(tournamentParticipation) {
            $scope.otournament = tournamentParticipation.tournament; 
            $scope.odivision = tournamentParticipation.division;
            q = {tournamentId: tournamentParticipation.tournament._id, teamId: tournamentParticipation.team._id};
            $scope.pagination.pageChanged();
            
          });

    };
    $scope.findPlayerTournaments = function(userId) {
      if (!$scope.authentication.user){
        return;
      }
      var q;
      $scope.sortType = 'tournamentPlayer.tournament.name'; 
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.limit = 64;
          q.page = $scope.pagination.currentPage;
          TournamentSignedPlayers.ByPlayerUserId.query(q, function (result) {
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.playerTournaments = result.data; 
          }, function (err) {
            $scope.error = err.data.message;
          });
        }
      };
      
      q = {userId: userId||$scope.authentication.user._id};
      
      $scope.pagination.pageChanged();
 
    };
    
    var _loadPlayerSign = function(tournamentId, teamId, userId) {
      if (!$scope.authentication.user || userId !== $scope.authentication.user._id ){
        
        return;
      }
      var q; 
      var user = $scope.authentication.user;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.limit = 64;
          q.page = $scope.pagination.currentPage;
          TournamentSignedPlayers.ByTournamentTeamUserId.query(q, function (result) {
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.playerTournaments = result.data; 
            
            if ($scope.playerTournaments.length === 0){
              //new
              $scope.tournamentPlayer = {
                tournament:tournamentId,
                team:teamId,
                affirmations:[]
              }; 
              if ($scope.otournament.affirmations && $scope.otournament.affirmations.length > 0) {
                $scope.otournament.affirmations.forEach(function(affirmation){
                  $scope.tournamentPlayer.affirmations.push(0);
                });
              }
            }
            else {
              $scope.tournamentPlayer = result.data[0];
              if ( $scope.tournamentPlayer.affirmations.length < $scope.otournament.affirmations.length) {
                if (!$scope.tournamentPlayer.affirmations)
                  $scope.tournamentPlayer.affirmations = [];
                /* for (var i = 0; i < $scope.otournament.affirmations.length - $scope.tournamentPlayer.affirmations.length; i++ ) {
                   $scope.tournamentPlayer.affirmations.push(0);
                 }*/
              }
            }
          }, function (err) {
            $scope.error = err.data.message;
          });
        }
      };
      
      q = {tournamentId:tournamentId, teamId:teamId, userId: userId};
      
      $scope.pagination.pageChanged();
 
    };
    
    $scope.isPlayerAgreed = function (otournament, tournamentPlayer){
      if (!tournamentPlayer || !otournament) return false;
      var agreed = tournamentPlayer.insuranceAcceptance && tournamentPlayer.aggreementAcceptance && 
          tournamentPlayer.liabilityAcceptance ;
      if (otournament.affirmations && otournament.affirmations.length > 0) {
        console.log(tournamentPlayer.affirmations);
        if (!tournamentPlayer.affirmations || tournamentPlayer.affirmations.length === 0)
          return false;
        otournament.affirmations.forEach(function(affirmation) {
            if (tournamentPlayer.affirmations.indexOf(affirmation) < 0) {
              agreed = false; 
              return;
            }
          });
        
        
      }
      console.log('agreed:'+ agreed);
      return agreed;
    };
    
    $scope.initialPlayerSign = function() {
      if (!$stateParams.tournamentId || !$stateParams.teamId || !$stateParams.userId ){
        $scope.errMsg = 'eInvalidData';
        return;
      } 
      loadTournament(function(){
         
      });
      _loadPlayerSign($stateParams.tournamentId, $stateParams.teamId,$stateParams.userId);

    };

    $scope.loadTournamentPlayer = function() {
      loadTournamentParticipation(function(tournamentParticipation) {
        $scope.oteam = tournamentParticipation.team;
        $scope.otournament = tournamentParticipation.tournament;
        $scope.odivision = tournamentParticipation.division;
      });

      PlayerParticipations.get({playerParticipationId: $stateParams.tournamentPlayerId}, function(tournamentPlayer) {
        $scope.tournamentPlayer = tournamentPlayer;
        console.log($scope.tournamentPlayer);
      }, function(errRes) {
        $scope.errMsg = errRes.data.message;
      });
    };

    $scope.tournamentPlayerSignup = function() {
      $scope.errMsg = null;
      var tournamentPlayer = $scope.tournamentPlayer;
      if(!$scope.isPlayerAgreed($scope.otournament, $scope.tournamentPlayer) ){
        $scope.errMsg = 'iTermsMustAggreed';
        return;
      } 
      if (tournamentPlayer.status === 'A') {
        $scope.errMsg = 'lApprovedTournamentPlayerNoUpdate';
        return;
      }
      
      
      var q = {tournamentId: tournamentPlayer.tournament._id, teamId: tournamentPlayer.team._id, userId: tournamentPlayer.user._id};
      console.log(q); 
      tournamentPlayer.tournamentId = 
      tournamentPlayer.status = 'S';
      TournamentSignedPlayers.selfUpdateTournamentPlayer(tournamentPlayer)
      .then(function (result) { 
        $scope.infoMsg = 'iTermsAccepted'; 
      }, function (errorResponse) {
        $scope.errMsg = errorResponse.data.message;
      });
      
      
            
    };

    $scope.tournamentPlayerUpdate = function() {
      $scope.errMsg = null;
      var tournamentPlayer = $scope.tournamentPlayer;
      if (tournamentPlayer.status === 'A') {
        $scope.errMsg = 'lApprovedTournamentPlayerNoUpdate';
        return;
      }

      var q = {tournamentId: tournamentPlayer.tournament._id, teamId: tournamentPlayer.team._id, userId: tournamentPlayer.user._id};
      TournamentSignedPlayers.selfUpdateTournamentPlayer(tournamentPlayer)
          .then(function (result) {
            $scope.infoMsg = 'playerInfoUpdated';
          }, function (errorResponse) {
            $scope.errMsg = errorResponse.data.message;
          });

    };
    
    $scope.findTeamTournamentParticipatingPlayers = function() {
      var q;
      $scope.sortType = 'tournamentPlayer.displayName';
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.limit = 64;
          q.page = $scope.pagination.currentPage;
          TeamTournamentPlayers.query(q, function (result) {
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.tournamentPlayers = result.data;
            $scope.loadTeamPlayers();
            $scope.pagedPlayers = $scope.getPagedPlayers($scope.tournamentPlayers, $scope.colsPerPage, $scope.rowsPerPage);
          }, function (err) {
            $scope.error = err.data.message;
          });
        }
      };
      loadTournamentParticipation(function(tournamentParticipation) {
        $scope.oteam = tournamentParticipation.team;
        $scope.otournament = tournamentParticipation.tournament;
        $scope.odivision = tournamentParticipation.division;
        q = {tournamentId: tournamentParticipation.tournament._id, teamId: tournamentParticipation.team._id};
        $scope.pagination.pageChanged();
         
      });
      
    };
    
    $scope.validateGender = function(tournamentPlayer) {
      var division = $scope.tournamentParticipation.division;
      if (division.genderCondition === TournamentConstants.GENDER_OPEN) {
        return true;
      }

      return (division.genderCondition === TournamentConstants.GENDER_MALE && tournamentPlayer.gender === 'male') ||
        (division.genderCondition === TournamentConstants.GENDER_FEMALE && tournamentPlayer.gender === 'female');
    };
    $scope.validateMinDOB = function(tournamentPlayer) {
      var division = $scope.tournamentParticipation.division;

      if (!division.minDOB || !tournamentPlayer.user.birthday) {
        return true;
      }

      var minDOB = new Date(division.minDOB);
      var birthday = new Date(tournamentPlayer.user.birthday);
      return birthday.getTime() > minDOB.getTime();
    };
    $scope.validateMaxDOB = function(tournamentPlayer) {
      var division = $scope.tournamentParticipation.division;

      if (!division.maxDOB || !tournamentPlayer.user.birthday) {
        return true;
      }

      var maxDOB = new Date(division.maxDOB);
      var birthday = new Date(tournamentPlayer.user.birthday);
      return birthday.getTime() < maxDOB.getTime();
    };
    
    $scope.findTournamentTeamPlayers = function() {
      if (!$stateParams.teamId){
        $scope.errMsg = 'iNoTeam';
        return;
      }
      if (!$stateParams.tournamentId){
        $scope.errMsg = 'iNoTournament';
        return;
      }

      //load the team participation
      $scope.findTeamInTournament( $stateParams.teamId, $stateParams.tournamentId);
      
      var q = {tournamentId: $stateParams.tournamentId, teamId: $stateParams.teamId};
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          TournamentTeamService.PlayersByTournamentTeam.query(q, function (result) {
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
            $scope.tournamentPlayers = result.data;
             
          }, function (err) {
            $scope.error = err.data.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };
    $scope.initTournamentPlayerSearch = function(){ 
      loadDivisionsByTournament($stateParams.tournamentId);
      _loadTournamentTeams();
      $scope.findTournamentPlayers();
    };

    /** find the signed up touranment players based on tournament ID*/
    $scope.findTournamentPlayers = function() {
      var tournamentId = $stateParams.tournamentId || $scope.getCurrentTournamentId();
      if (!tournamentId){
        $scope.errMsg = 'iNoTournament';
        return;
      }
      

      //load the team participation
      //$scope.findTeamInTournament( $stateParams.teamId, tournamentId);
      
      var q = {tournamentId: tournamentId};
      if($state.is('otournaments.playerStandings')) {
        q.sort = $scope.standings.selectedField;
      }
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      } 
      if ($scope.divisionId !== '') {
        q.division = $scope.divisionId;
      } 
      if ($scope.teamId !== '') {
        q.team = $scope.teamId;
      }
      q.limit = 32;
      loadTournament();
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          TournamentSignedPlayers.ByTournament.query(q, function (result) {
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalPlayers = result.total;
            $scope.tournamentPlayers = result.data;
             
          }, function (err) {
            $scope.error = err.data.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };
    
    $scope.searchOplayers = function(text, multiple) {
      if (!text.length) return;

      Oplayers.query({keywords: text}, function (result) {
        if (!multiple) {
          $scope.oplayers = result.data;
          return;
        }


        $scope.oplayers = [];

        // if multiple inputs allowed
        // we need check if the option is already selected
        result.data.forEach(function (player) {
          if ($scope.otournamentTeam.players.indexOf(player._id) > -1)
            return;

          $scope.oplayers.push(player);
        });
      });
    };



    /**
     * loads unparticipating players of a team
     */
    $scope.team = {selectedTeamPlayers: []};
    //$scope.selectedTeamPlayers = [];

    $scope.loadTeamPlayers = function() {

      var tournamentPlayerUsers = $scope.tournamentPlayers.map(function(tournamentPlayer) {
        return tournamentPlayer.user;
      });

      OtmemberService.teamPlayers.query({teamId: $scope.oteam._id, limit: 30}, function (result) {
        //check for already existing tournament players
        //tournamentPlayers
        $scope.teamPlayers = result.data.map(function(teamPlayer) {
          teamPlayer.displayName = teamPlayer.user.displayName;
          if(tournamentPlayerUsers.indexOf(teamPlayer.user._id) === -1) {
            teamPlayer.ticked = false;
          } else {
            teamPlayer.ticked = true;
          }
          return teamPlayer;
        });
      });
    };

    $scope.updateTournamentPlayers = function() {

      var tournamentPlayerUsers = $scope.tournamentPlayers.map(function(tournamentPlayer) {
        return tournamentPlayer.user;
      });

      //remove player in this case
      if($scope.team.selectedTeamPlayers.length < tournamentPlayerUsers.length) {
        var otmemberUsers = $scope.team.selectedTeamPlayers.map(function(teamPlayer) {
          return teamPlayer.user._id;
        });

        var removedPlayers = $scope.tournamentPlayers.filter(function(tournamentPlayer) {
          //guest player is not in the list
          if(otmemberUsers.indexOf(tournamentPlayer.user) === -1 && !tournamentPlayer.isGuest()) {
            return true;
          }
        }).map(function(tournamentPlayer) {
          return tournamentPlayer._id;
        });

        removedPlayers.forEach(function(removedPlayerParticipationId) {
          $scope.removePlayer(removedPlayerParticipationId);
        });

      } else {
        //add players if selected
        console.log($scope.team.selectedTeamPlayers);
        var otmembers = $scope.team.selectedTeamPlayers.filter(function(teamPlayer) {
          console.log(tournamentPlayerUsers.indexOf(teamPlayer.user._id));
          if(tournamentPlayerUsers.indexOf(teamPlayer.user._id) === -1) {
            return true;
          }
        }).map(function(teamPlayer) {
          return teamPlayer._id;
        });
        console.log(otmembers);
        if(!otmembers.length) return;

        TournamentTeamService.addOtmembersToTournament($scope.tournamentParticipation._id, otmembers).then(function(tournamentPlayers) {
          $scope.msg = $translate.instant('playerAddedToTournament');
          $scope.pagination.pageChanged();
          $scope.team.selectedTeamPlayers = [];
        }, function (errorResponse) {
          $scope.error = errorResponse.data.message;
          $scope.msg = null;
        });
      }
    };

    $scope.addPlayer = function(oplayer) {
      var tournamentPlayer = new TournamentPlayers({oplayer: oplayer._id});
      tournamentPlayer.$save({tournamentParticipationId: $scope.tournamentParticipation._id}, function (res) {
        if (res.isGuest) {
          $scope.msg = $translate.instant('guestPlayerAddedToTournament');
        } else {
          $scope.msg = $translate.instant('playerAddedToTournament');
        }
        $scope.error = null;
        $scope.pagination.pageChanged();
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
        $scope.msg = null;
      });
    };

    $scope.addAllPlayers = function(tournamentParticipation) {
      TournamentTeamService.addAllPlayers(tournamentParticipation._id)
        .then(function(response) {
          $scope.error = null;
          // reload participating tournaments
          $scope.pagination.pageChanged();
        }, function(response) {
          $scope.error = response.data.message;
          $scope.msg = null;
        });
    };

    $scope.removePlayer = function(playerParticipationId) {
      PlayerParticipations.remove({playerParticipationId: playerParticipationId}, function() {
        for (var i = 0; i < $scope.tournamentPlayers.length; i++){ 
          if (playerParticipationId === $scope.tournamentPlayers[i]._id){
            var removedPlayer = $scope.tournamentPlayers[i];
            $scope.tournamentPlayers.splice(i, 1);
            $scope.loadTeamPlayers();
            $scope.msg = $translate.instant('tournamentTeamMemberDeleted') + removedPlayer.displayName;
          }
        }
       
      }, function(errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.setCaptain = function(playerId, $index) {
      var captain = new ParticipationCaptains({captain: playerId});
      captain.$save({tournamentParticipationId: $scope.tournamentParticipation._id}, function () {
        $scope.tournamentPlayers[$index].role = 'captain';
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
        $scope.msg = null;
      });
    };

    $scope.removeCaptain = function(playerId, $index) {
      ParticipationCaptains.remove({tournamentParticipationId: $scope.tournamentParticipation._id, playerId: playerId}, function() {
        $scope.tournamentPlayers[$index].role = 'player';
      });
    };

    $scope.approvePlayers = function(tournamentParticipationId, index) {
      TournamentTeamService.approvePlayers(tournamentParticipationId)
        .then(function(response) {
          if (typeof index !== 'undefined') {
            $scope.tournamentParticipations[index] = response.data;
            return;
          }
          $scope.msg = 'iTournamentPlayerAllApproved';
          $scope.tournamentPlayers.forEach(function(tournamentPlayer){
            tournamentPlayer.status = 'A';
          });
          $scope.tournamentParticipation = response.data;
        });
    };
    $scope.cancel = function (){
      window.history.back();
    };

    $scope.initInvite = function () {
      $scope.oteams = {};
      $scope.oteams.list = [];
      $scope.oteams.selectedTeam = [];
      
      if ($stateParams.divisionId){
        $scope.odivisionId = $stateParams.divisionId;
        loadDivision();
      }
      else if ($stateParams.tournamentId){
        $scope.tournamentMode = true;
        //loadTournament();
        loadDivisionsByTournament($stateParams.tournamentId, function(divisions){
           
          if (divisions && divisions.length > 0){
            $scope.odivision = divisions[0];
            $scope.odivisionId = divisions[0]._id; 
            
            $scope.otournament = divisions[0].tournament; 
            if ($scope.otournament.sponsors && $scope.otournament.sponsors.length > 0){
              $scope.sponsors = $scope.otournament.sponsors; 
            }
          }
        });
         
      }
      else {
        $scope.error = 'iNoTournament';
        return;
      }
    };

    $scope.searchTeam = function(text) {
      if (!text.length) return;

      Oteams.query({keywords: text}, function (result) {
        $scope.oteams.list = result.data;
      });
    };

    $scope.inviteTeam = function() {
      if (!$scope.oteams.selectedTeam) {
        $scope.error = $translate.instant('select_team');
        return;
      }
      var divisionId = $stateParams.divisionId;
      if ($scope.odivisionId) divisionId = $scope.odivisionId;
      if (!divisionId) {
        $scope.error = $translate.instant('select_division');
        return;
      }
      TournamentTeamService.inviteTeam(divisionId, $scope.oteams.selectedTeam._id)
        .then(function(response) {
          $scope.msg = response.data.message;
          $scope.error = null;
        }, function(response) {
          $scope.error = response.data.message;
          $scope.msg = null;
        });
    };

    $scope.initInvitationAccept = function() {
      if (!Authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }   
      $scope.msg ='confirm_tournament_participation';
      loadDivision();
      loadTeam();
    };

    $scope.acceptInvitation = function() {
      var divisionId = $stateParams.divisionId; 
      if ($scope.odivision && $scope.odivision._id){
        divisionId = $scope.odivision._id;
      }
      TournamentTeamService.acceptInvitation(divisionId, $stateParams.teamId, $location.search().token, $location.search().signupCode)
        .then(function(response) {
          $scope.msg = $translate.instant('appliedToTournament');
          $scope.error = null;
        }, function(response) {
          $scope.error = response.data.message;
          $scope.msg = null;
        });
    };

    $scope.initInsuranceAccept = $scope.initLiabilityAccept = function() {
      loadTournamentParticipation(function(tournamentParticipation) {
        $scope.tournamentParticipation = tournamentParticipation;
      });
    };

    $scope.acceptLiability = function() {
      return $http.get('/api/otournaments/' + $scope.tournamentParticipation.tournament._id + '/oteams/' + $scope.tournamentParticipation.team._id + '/players/' + Authentication.user._id)
        .then(function(res) {
          return TournamentTeamService.acceptPlayerLiability(res.data._id);
        }).then(function(res) {
          return $state.go('otournaments.profile', {tournamentId: $scope.tournamentParticipation.tournament._id});
        });
    };

    $scope.acceptInsurance = function() {
      if ($location.search().player) {
        return $http.get('/api/otournaments/' + $scope.tournamentParticipation.tournament._id + '/oteams/' + $scope.tournamentParticipation.team._id + '/players/' + Authentication.user._id)
          .then(function(res) {
            return TournamentTeamService.acceptPlayerInsurance(res.data._id);
          }).then(function(res) {
            return $state.go('otournaments.profile', {tournamentId: $scope.tournamentParticipation.tournament._id});
          });
      }

      TournamentTeamService.acceptTeamInsurance($scope.tournamentParticipation._id)
        .then(function(res) {
          return $state.go('oteams.managedtournaments', {teamId: $scope.tournamentParticipation.team._id});
        });
    };
    var getTournamentTeamData = function(otournamentTeams, includeStaff){
      var oneRow = [];
      var dataSet = [];
      var oneCell = null;
      otournamentTeams.forEach(function(otournamentTeam, index){
        var i = 0;
        oneRow =[]; 
        oneRow.push(otournamentTeam.team.name);
        oneRow.push(otournamentTeam.division.title);
        if (otournamentTeam.managers && otournamentTeam.managers.length > 0) {
          oneCell = otournamentTeam.managers[0].displayName;
          for (i = 1; i < otournamentTeam.managers.length; i++) {
            oneCell += ', ' + otournamentTeam.managers[i].displayName;
          }
          oneRow.push(oneCell); 
        }
        else
            oneRow.push('');
        
        oneRow.push(otournamentTeam.players.length);
        oneRow.push($translate.instant('vTorunamentTeamStatus' + otournamentTeam.status));
        if (includeStaff){
          if (otournamentTeam.coaches && otournamentTeam.coaches.length > 0) {
            oneCell = otournamentTeam.coaches[0].displayName;
            for (i = 1; i < otournamentTeam.coaches.length; i++) {
              oneCell += ', ' + otournamentTeam.coaches[i].displayName;
            }
            oneRow.push(oneCell); 
          }
          else
              oneRow.push('');

          if (otournamentTeam.captains && otournamentTeam.captains.length > 0) {
            oneCell = otournamentTeam.captains[0].displayName;
            for (i = 1; i < otournamentTeam.captains.length; i++) {
              oneCell += ', ' + otournamentTeam.captains[i].displayName;
            }
            oneRow.push(oneCell); 
          }
          else
              oneRow.push('');

          if (otournamentTeam.players && otournamentTeam.players.length > 0) {
            oneCell = otournamentTeam.players[0].displayName;
            for (i = 1; i < otournamentTeam.players.length; i++) {
              oneCell += ', ' + otournamentTeam.players[i].displayName;
            }
            oneRow.push(oneCell); 
          }
          else
              oneRow.push('');
        }
         
        dataSet.push(oneRow);
        
      });
      return dataSet;
    };
    
    $scope.downloadTournamentTeams = function() {
      if (!$scope.otournamentTeams)
        return;
      var data = getTournamentTeamData($scope.otournamentTeams);
      $scope.CoreService.downloadData(data, 'oleole-tournament-teams.csv'); 
    };
    
    var getTournamentPlayerData = function(tournamentPlayers, includeStaff){
         var oneRow = [];
         var dataSet = [];
         var oneCell = null;
         tournamentPlayers.forEach(function(tournamentPlayer, index){
           var i = 0;
           oneRow =[]; 
           oneRow.push(tournamentPlayer.team.name);
           oneRow.push(tournamentPlayer.tournament.title);
           oneRow.push(tournamentPlayer.displayName);
           oneRow.push(tournamentPlayer.lastName);
           oneRow.push(tournamentPlayer.firstName);
           oneRow.push(tournamentPlayer.jerseyNumber);
           oneRow.push(tournamentPlayer.email);
           oneRow.push(tournamentPlayer.cellphone);
           oneRow.push(tournamentPlayer.birthday);
           oneRow.push(tournamentPlayer.gender);
           oneRow.push(tournamentPlayer.idType);
           oneRow.push(tournamentPlayer.idLast);  

           oneRow.push(tournamentPlayer.status); 
          

           dataSet.push(oneRow);

         });
         return dataSet;
       };

    $scope.downloadTournamentTeamMembers = function() {
      if (!$scope.tournamentPlayers)
        return;
      var data = getTournamentPlayerData($scope.tournamentPlayers);
      $scope.CoreService.downloadData(data, 'oleole-tournament-players.csv'); 
    };

    $scope.update = function (otournamentTeam) {
      otournamentTeam.$update(function () {
        console.log('UPDATED');
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };  
    $scope.updateTournamentPlayer = function (otournamentPlayer) {
      otournamentPlayer.$update(function () {
        console.log('UPDATED otournamentPlayer');
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };
  }
]);
