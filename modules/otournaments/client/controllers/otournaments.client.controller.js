'use strict';

angular.module('otournaments').controller('OtournamentsController', ['$scope', '$stateParams', '$state', '$location', '$translate', 'Authentication', 'Otournaments', 'TournamentConstants', 'TournamentDivisions', 'DirectedTournaments', 'TournamentService', 'Sponsors', 'LocationService', 'CoreService','OgameService', 'EdocService', 'Users', 'Oreferees', 'Odivisions', '$window', 'CoreConstants',
  function($scope, $stateParams, $state, $location, $translate, Authentication, Otournaments, TournamentConstants, TournamentDivisions, DirectedTournaments, TournamentService, Sponsors, LocationService, CoreService, OgameService, EdocService, Users, Oreferees, Odivisions, $window, CoreConstants) {
    $scope.TournamentConstants = TournamentConstants;
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.CoreService = CoreService;
    
    $scope.viewMode = 'grid';
    $scope.sortType = 'title';  
    $scope.sortReverse = false;   
    $scope.filterKeyword = ''; 
    $scope.newAffirmation = {message:''};
    
    var genQRCodePath = function (tournamentId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('otournaments.profile', {tournamentId: tournamentId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;
      
    };
    var setTournament = function(tournament){
      $scope.otournament = tournament;
      if ($scope.otournament.sponsors && $scope.otournament.sponsors.length > 0){
        $scope.sponsors = $scope.otournament.sponsors; 
      }
    };
    var loadTournament = function (callback) {
      Otournaments.get({tournamentId: $stateParams.tournamentId}, function (otournament) {
        $scope.otournament = otournament;
        if (otournament.sponsors && otournament.sponsors.length > 0){
          $scope.sponsors = otournament.sponsors; 
        }
        genQRCodePath($scope.otournament._id);
        if (callback)
          callback(otournament);
      });
    }; 
    var loadDivision = function (callback) {
      Odivisions.get({divisionId: $stateParams.divisionId}, function (odivision) {
        $scope.odivision = odivision;
        setTournament(odivision.tournament);
        if (callback)
          callback(odivision);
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
    
    $scope.validate = function () {
      if (!$scope.otournament.directors || $scope.otournament.directors.length === 0) {
        $scope.errMsg = 'iDirectorRequired';
        return false;
      }
      return true;
    };
    $scope.create = function () { 
      if (!$scope.validate())
        return;
      var otournament = new Otournaments($scope.otournament);
     
      otournament.$save(function () {
        $state.go('otournaments.managedTournaments', {tournamentId: otournament._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };
    $scope.update = function () {
      if (!$scope.validate())
        return;
      var otournament = new Otournaments($scope.otournament);
      /*otournament.gameTimes = $scope.otournament.gameTimes.map(function(gameTime) {
        return gameTime.code;
      });*/ 
      otournament.$update(function () {
        $state.go('otournaments.managedTournaments', {tournamentId: otournament._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };
    $scope.addAffirmation = function() {
      if (!$scope.newAffirmation.message || $scope.newAffirmation.message.trim().length === 0) {
        $scope.affrimationMsg = 'iPlayAffirmationInvalid';
        return;
      }
      
      if (!$scope.otournament.affirmations)
        $scope.otournament.affirmations = [];
      $scope.otournament.affirmations.push($scope.newAffirmation.message);
      $scope.newAffirmation.message = '';
      
      $scope.affrimationMsg = null;
    };
    $scope.removeAffirmation = function(index) {
      $scope.otournament.affirmations.splice(index, 1);
       
    };
    $scope.viewTournament = function() {
      loadTournament(function(otournament) {
        $scope.otournament = otournament;
      });
    };

    $scope.initManageReferees = function() {
      loadTournament();
    };

    // Remove existing Division
    $scope.remove = function(otournament, index) {
      var confirm = $window.confirm($translate.instant( 'qDeleteTournament')); 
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
        return Otournaments.remove({tournamentId: otournament._id}, function(){
          return $scope.otournaments.splice(index, 1);
        }, errorHandler);
      }

      $scope.otournament.$remove(function() {
        $state.go('home');
      }, errorHandler);
    };

    $scope.loadEditForm = function() {
      loadTournament(function(otournament) {
        // workaround for date validation bug
        // otournament.startDate = moment(otournament.startDate).format('YYYY-MM-DD');
        // otournament.endDate = moment(otournament.endDate).format('YYYY-MM-DD');
        console.log(moment(otournament.startDate).format('YYYY-MM-DD') + otournament.startDate);
        loadForm();
        loadLocations(otournament);
      });
    };

    var loadForm = function () {
      $scope.adv = {};
      $scope.gameTimesArray = TournamentConstants.allGameTimes.map(function(gameTime) {
        return {
          code: gameTime,
          name: $translate.instant(TournamentConstants.gameTimes[gameTime]),
          selected: $scope.otournament.gameTimes.indexOf(gameTime) > -1
        };
      });
    };
    
    $scope.isTournamentDirector = function (otournament){
       
      if (!$scope.authentication || !$scope.authentication.user)
        return false; 
      return TournamentService.isTournamentDirector($scope.authentication.user, otournament); 
    };

    $scope.newTournament = function() {
      $scope.otournament = {
        scheduleType:'2RR',
        winPoints: 3,
        tiePoints: 1,
        lossPoints: 0,
        competenceLevel: 5,
        visibility:'P',
        liabilityRelease:'P',
        insurancePolicy:'R',
        signupType:'O',
        sponsors: [],
        directors:[$scope.authentication.user],
        gameDays:['SAT','SUN'],
        gameTimes: ['A','P'],
        location:{country:'USA'}
      };
      loadForm();
      
      loadLocations($scope.otournament);     
    };
    var searchObject = function (service, prop, text, multiple) {
      multiple = multiple || true;
      if (!text.length) {
        $scope[prop] = [];
        return;
      }

      var q = {keywords: text};
      if (prop === 'coaches' || prop === 'headCoach')
        q.role = 'coach';
      else if (prop === 'referees' )
        q.role = 'referee';
      else if (prop === 'directors') 
        q.role = 'director';
      service.query(q, function (resources) {
        if (!$scope.otournament[prop] || !$scope.otournament[prop].length || !multiple) {
          $scope[prop] = resources.data;
          return;
        }

        // if multiple inputs allowed
        // we need check if the option is already selected
        resources.data.forEach(function (resource) {
          var i = $scope.otournament[prop].findIndex(function(target) {
            return (target._id || target) === (resource._id || resource);
          });
          if (i > -1)
            return;

          $scope[prop].push(resource);
        });
      });
    };

    $scope.searchReferees = function (text) {
      searchObject(Users, 'referees', text);
    }; 
    $scope.searchDirectors = function (text) {
      searchObject(Users, 'directors', text);
    }; 
    
    $scope.searchSponsors = function (text) {
      if (!text.length) return;

      Sponsors.query({keywords: text}, function (resources) {
        if (!$scope.otournament.sponsors || !$scope.otournament.sponsors.length) {
          $scope.sponsors = resources.data;
          return;
        }

        resources.data.forEach(function (resource) {
          if ($scope.otournament.sponsors.indexOf(resource._id) > -1)
            return;

          $scope.sponsors.push(resource);
        });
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

      if ($scope.adv.selectedCountry !== '') {
        q.country = $scope.adv.selectedCountry;
      }

      if ($scope.adv.selectedState) {
        q.state = $scope.adv.selectedState.state;
      }

      if ($scope.adv.selectedCity) {
        q.city = $scope.adv.selectedCity.city;
      }

      if($scope.adv.selectedDistrict) {
        q.district = $scope.adv.selectedDistrict.district;
      }

      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          q.page = $scope.pagination.currentPage;
          Otournaments.query(q, function (result) {
            $scope.otournaments = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (error) {
            $scope.error = error.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    $scope.directedTournaments = function() {
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          DirectedTournaments.query({page: $scope.pagination.currentPage}, function (result) {
            $scope.otournaments = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (error) {
            $scope.error = error.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    $scope.date = {};

    $scope.date.disabled = function(date, mode) {
      return false; //( mode === 'day' && ( date.getDay() === 0 || date.getDay() === 6 ) );
    };
    $scope.date.toggleMin = function() {
      $scope.date.minDate = new Date();
    };
    $scope.date.toggleMin();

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
    $scope.date.signupLastDate = function($event) {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.date.openedSignupLastDate = true;
    };
    $scope.date.roastSealDate = function($event) {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.date.openedRoastSealDate = true;
    };

    $scope.date.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };
    $scope.date.dateFormat = 'yyyy-MM-dd';

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.adv.statesOfCountry = states;
        if (!$scope.otournament) return;
        CoreService.setSelectedState($scope.otournament.location, states);
      });
    };

    $scope.loadCities = function (state) {
      LocationService.cityListOfCountry(state).then(function (cities) {
        $scope.adv.citiesOfCountry = cities;
        if (!$scope.otournament) return;
        CoreService.setSelectedCity($scope.otournament.location, cities);
      });
    };

    $scope.loadDistricts = function (city) {
      LocationService.districtListOfCountry(city).then(function (districts) {
        $scope.adv.districtsOfCountry = districts;
        if (!$scope.otournament) return;
        CoreService.setSelectedDistrict($scope.otournament.location, districts);
      });
    };

    var loadLocations = function (otournament) {
      var location = otournament.location;

      if (!location) {
        return;
      }
      $scope.loadStates(location.country);
      if (typeof location.state === 'object') {
        $scope.loadCities(location.state._id);
      }

      if (typeof location.city === 'object') {
        $scope.loadDistricts(location.city._id);
      }
    };
    
    
    var gamesByTournament = function (tournamentId, divisionId) { 
      if (!tournamentId && !divisionId) {
        $scope.error = 'iNoTournament';
        return; 
      }
      var q = {};
      if (tournamentId) q.tournamentId = tournamentId;
      if (divisionId) q.divisionId = divisionId;
      
      q.limit = 128;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          if (tournamentId) {
            OgameService.ByTournament.get(q, function (result) {
              $scope.ogames = result.data; 

              $scope.pagination.perPage = result.limit;
              $scope.pagination.totalItems = result.total;
            }, function (httpErrorResponse) {
              $scope.error = httpErrorResponse.message;
            });
          }
          if (divisionId) {
            OgameService.ByDivision.get(q, function (result) {
              $scope.ogames = result.data; 

              $scope.pagination.perPage = result.limit;
              $scope.pagination.totalItems = result.total;
            }, function (httpErrorResponse) {
              $scope.error = httpErrorResponse.message;
            });
          }
        }
      };
      $scope.pagination.pageChanged();
    };

    $scope.loadTournamentGames = function (editMode) {  
      $scope.editMode = editMode;
      if ($stateParams.divisionId) {
        loadDivision();
      }
      else {
        loadTournament(null);
        loadDivisionsByTournament($stateParams.tournamentId);
      }
      
      $scope.sortType = 'startDate';  
      gamesByTournament($stateParams.tournamentId, $stateParams.divisionId);
      
    };
    
    $scope.loadDivisionGames = function (editMode, divisionId) { 
      console.log('loadDivisionGames');
      $scope.editMode = editMode;
      if (divisionId) {
        Odivisions.get({divisionId: divisionId}, function (odivision) {
          $scope.odivision = odivision;
          setTournament(odivision.tournament);
           
        });
      } 
      $scope.sortType = 'startDate';  
      gamesByTournament(null, divisionId);
    };    
    var _edocsByTournament = function (tournamentId) {
      if (!tournamentId) {
        $scope.error = 'iNoTournament';
        return;
      }
      var q = {tournamentId: tournamentId};
      q.limit = 12;
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      }
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          EdocService.ByTournament.get(q, function (result) {
            $scope.edocs = result.data; 
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };
    
    var _managededocsByTournament = function (tournamentId) {
      if (!tournamentId) {
        $scope.error = 'iNoTournament';
        return;
      }
      var q = {tournamentId: tournamentId};
      q.limit = 12;
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      }
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          EdocService.ManagedByTournament.get(q, function (result) {
            $scope.edocs = result.data; 

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };
    
    $scope.edocsByTournament = function () { 
      loadTournament(null);
      _edocsByTournament($stateParams.tournamentId);
    };
    
    $scope.managededocsByTournament = function () { 
      loadTournament(null);
      _managededocsByTournament($stateParams.tournamentId);
    };

    var updateReferees = function(cb) {
      Otournaments.update({tournamentId: $scope.otournament._id}, {referees: $scope.otournament.referees}, function() {
        if (cb) cb();
      });
    };
    
    $scope.removeReferee = function ($index) {
      $scope.otournament.referees.splice($index, 1);
      updateReferees();
    };
    
    $scope.addReferee = function (referee) {
      $scope.otournament.referees.push(referee);
      updateReferees(function() {
        $scope.isAddClicked = false;
      });
    };
   
    
    $scope.downloadTournamentGames = function() {
      if (!$scope.ogames || $scope.ogames.length === 0)
        return;
      var data = OgameService.getGameData($scope.ogames);
      $scope.CoreService.downloadData(data, 'oleole-tournament-games.csv'); 
    };
    
    $scope.cancel = function (){
      window.history.back();
    };
  }
]);
