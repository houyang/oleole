'use strict';

angular.module('oteams').controller('OteamController', ['$scope', '$stateParams', '$state', '$window', '$location', '$translate', '$locale', 'Authentication', 'Oteams', 'Sponsors', 'Ofields', 'Oclubs', 'Users', 'Oplayers', 'CoreService', 'LocationService', 'OteamService', 'Otmembers', 'OtmemberService', 'OtmemberConstants', 'CoreConstants',
  function ($scope, $stateParams, $state, $window, $location, $translate, $locale, Authentication, Oteams, Sponsors, Ofields, Oclubs, Users, Oplayers, CoreService, LocationService, OteamService, Otmembers, OtmemberService, OtmemberConstants, CoreConstants) {
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.CoreService = CoreService;

    var loadTeam = function (callback) {
      var onTeamLoad = function (oteam) {
        $scope.oteam = oteam;
        $scope.sponsors = $scope.oteam.sponsors;
        if (callback)
        callback(oteam);
      };
      if ($stateParams.teamId) { 
        Oteams.get({teamId: $stateParams.teamId}, onTeamLoad);
      }
    };

    var genQRCodePath = function (teamId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('oteams.view', {teamId: teamId});
      $scope.qrCodePath = '/api/barcode?bcText=' + $location.absUrl(); 
    };

    $scope.viewTeam = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadTeam(function(oteam) {
        genQRCodePath($scope.oteam._id); 
        $scope.coverImageLinks = [];
        $scope.oteam.coverImageLinks.forEach(function(coverImageLink){
          if(coverImageLink){
            $scope.coverImageLinks.push(coverImageLink);
          }
        });
        if (Authentication.isPlayer()) {
          OtmemberService.findMembership(oteam._id)
            .then(function(response) {
              $scope.otmember = response.data;
            });
        }
      });
    };
    var loadLocations = function (oteam) {
      var address = oteam.address;

      if (!address) {
        return;
      }
      $scope.loadStates(address.country);
      if (typeof address.state === 'object') {
        $scope.loadCities(address.state._id);
      }

      if (typeof address.city === 'object') {
        $scope.loadDistricts(address.city._id);
      }
    };

    $scope.newTeam = function () {
      $scope.adv = {};
      $scope.oteam = {
        managers:[$scope.authentication.user],
        captains:[$scope.authentication.user],
        coaches: [],
        sponsors: [],
        coverImageLinks:[]
      };
      $scope.oteam.coverImageLinks.push('');
      $scope.oteam.coverImageLinks.push('');
      $scope.oteam.coverImageLinks.push('');
      $scope.oteam.coverImageLinks.push('');
    };

    $scope.validate = function () {
      if (!$scope.oteam.managers || $scope.oteam.managers.length === 0) {
        $scope.errMsg = 'iTeamManagerRequired';
        return false;
      }
      return true;
    };
    $scope.create = function () {
      if (!$scope.validate())
        return;
      var oteam = new Oteams($scope.oteam);
      oteam.$save(function () { 
        $state.go('oteams.myManagedTeams', {teamId: $scope.oteam._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.isTeamPlayer = function () {
      if (!$scope.otmember) return false;

      return $scope.otmember.status === OtmemberConstants.STATUS_ACTIVE;
    };

    $scope.canApply = function() {
      if (!$scope.otmember) return true;

      return $scope.otmember.status === OtmemberConstants.STATUS_DEACTIVE;
    };

    $scope.hasApplied = function() {
      if (!$scope.otmember) return false;

      return $scope.otmember.status === OtmemberConstants.STATUS_APPLIED;
    };

    $scope.isTeamCoach = function () {
      if (!$scope.oteam.coaches)
        return false;
      return $scope.oteam.coaches.some(function(coach) {
        return coach._id === Authentication.user._id;
      });
    };
    
    $scope.isTeamManager = function (oteam) { 
      return Authentication.isTeamManager(oteam);  
    };

    $scope.findOne = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadTeam(function(oteam) {
        if ($scope.isPlayer && oteam) {
          OtmemberService.findMembership(oteam._id)
            .then(function(response) {
              $scope.otmember = response.data;
            });
        }
      });
    };

    $scope.loadEditForm = function () {
      $scope.adv = {};
      loadTeam(function (oteam) {
        // workaround for date validation bug
        oteam.createdDate = moment(oteam.createdDate).format('YYYY-MM-DD');
        if(!$scope.oteam.coverImageLinks || $scope.oteam.coverImageLinks.length === 0){
          $scope.oteam.coverImageLinks = [];

          $scope.oteam.coverImageLinks.push('');
          $scope.oteam.coverImageLinks.push('');
          $scope.oteam.coverImageLinks.push('');
          $scope.oteam.coverImageLinks.push(''); 
        }
        loadLocations(oteam);
      });
    };
 
    var _searchTeams = function(q){
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          Oteams.query(q, function (result) { 
            $scope.oteams = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();

    };
    

    $scope.search = function () {
      var q = {};
      if ($stateParams.keywords)
        $scope.adv.keywords = $stateParams.keywords;
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      }
      q.limit = 12;
      _searchTeams(q);
    };

    var teamsByCoach = function (coachUserId) {
      if (!coachUserId) {
        $scope.error = 'iNoCoach';
        return;
      }
      var q = {coachUserId: coachUserId};
      q.limit = 50;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          OteamService.ByCoach.get(q, function (result) {
            $scope.oteams = result.data; 

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    var teamsByPlayer = function () {
      var q = {status: OtmemberConstants.STATUS_ACTIVE};
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          q.page = $scope.pagination.currentPage;
          OtmemberService.affiliatedTeams.query(q, function(result) {
            $scope.oteammembers = result.data;
            $scope.oteams = [];
            for (var i = 0; i < $scope.oteammembers.length; i++){
              $scope.oteams.push($scope.oteammembers[i].team);
            }
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          });
        }
      };
      $scope.pagination.pageChanged();
    };


    var teamsByManager = function (managerUserId) {
      if (!managerUserId) {
        $scope.error = 'iNoManager';
        return;
      }
      var q = {managerUserId: managerUserId};
      q.limit = 50;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          OteamService.ByManager.get(q, function (result) {
            $scope.oteams = result.data; 

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };


    $scope.myPlayingTeams = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }
      return teamsByPlayer();

    };


    $scope.myCoachingTeams = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }

      return teamsByCoach($scope.authentication.user._id);

    };
    
    $scope.myManagedTeams = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }

      return teamsByManager($scope.authentication.user._id);

    };

    $scope.joinTeam = function () {
      OtmemberService.apply($scope.oteam._id)
        .then(function(response) {
          $scope.otmember = response.data;
          $scope.msg = 'teamMemberApplied';
        });
    };

    $scope.quitTeam = function () {
      Otmembers.remove({ otmemberId: $scope.otmember._id }, function() {
          
          $scope.otmember = null;
          $scope.msg = 'teamMemberQuit';
        });
         
    };

    $scope.cancelApplication = function() {
      Otmembers.remove({ otmemberId: $scope.otmember._id }, function() {
        $scope.otmember = null;
        $scope.msg = 'teamMemberApplicationCacelled';
      });
    };

    // Remove existing Team
    $scope.remove = function(oteam, index) {

      var confirm = $window.confirm($translate.instant( 'qDeleteOteam'));
      if(!confirm) {
        return;
      }

      var errorHandler = function(errorResponse) {
        if (errorResponse.data.errorCode === CoreConstants.errorCodes.DEPENDENTS_EXIST) {
          $scope.dependencyError = true;
          $scope.dependency = errorResponse.data.errorMeta;
          $scope.dependencyErrorMessage = $translate.instant('following_dependency_error_detected') +
            ': ' + $translate.instant('dependency_error_' + $scope.dependency.model, {count: $scope.dependency.count});
        }
      };

      if (typeof index !== 'undefined') {
        return Oteams.remove({teamId: oteam._id}, function() {
          $scope.oteams.splice(index, 1);
        }, errorHandler);
      }


      $scope.oteam.$remove(function() {
        $state.go('oteams.myManagedTeams', {teamId: $scope.oteam._id});
      }, errorHandler);
    };

    $scope.date = {};

    $scope.date.toggleMin = function () {
      $scope.minDate = $scope.minDate ? null : new Date(1900, 1, 1);
    };
    $scope.date.toggleMin();
    $scope.date.toggleMax = function () {
      $scope.maxDate = new Date();
      // $scope.maxDate = $scope.maxDate ? null : new Date(2000, 1, 1);
      //$scope.maxDate.setFullYear($scope.maxDate.getFullYear() - 14);

    };
    $scope.date.toggleMax();


    $scope.date.openDatePicker = function ($event) {
      $event.preventDefault();
      $event.stopPropagation();

      $scope.date.datepickerOpened = true;
    };

    $scope.date.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };
    $scope.date.dateFormat = 'yyyy-MM-dd';

    var search = function (service, prop, text, multiple) {
      multiple = multiple || true;
      if (!text.length) {
        $scope[prop] = [];
        return;
      }

      var q = {keywords: text};
      if (prop === 'coaches' || prop === 'headCoach')
        q.role = 'coach';

      service.query(q, function (resources) {
        if (!$scope.oteam[prop] || !$scope.oteam[prop].length || !multiple) {
          $scope[prop] = resources.data;
          return;
        }

        if (!$scope[prop]) $scope[prop] = [];

        // if multiple inputs allowed
        // we need check if the option is already selected
        resources.data.forEach(function (resource) {
          var i = $scope.oteam[prop].findIndex(function(target) {
            return (target._id || target) === (resource._id || resource);
          });
          if (i > -1)
            return;

          $scope[prop].push(resource);
        });
      });
    };

    $scope.searchSponsors = function (text) {
      search(Sponsors, 'sponsors', text);
    };

    $scope.searchOfields = function (text) {
      search(Ofields, 'ofields', text, false);
    };

    $scope.searchOclub = function (text) {
      search(Oclubs, 'oclubs', text, false);
    };

    $scope.searchHeadCoach = function (text) {
      search(Users, 'headCoach', text, false);
    };

    $scope.searchCoaches = function (text) {
      search(Users, 'coaches', text);
    };
    $scope.searchManagers = function (text) {
      search(Users, 'managers', text);
    };

    $scope.searchCaptains = function (text) {
      search(Users, 'captains', text);
    };
    

    $scope.update = function () { 
      if (!$scope.validate())
        return;  
      $scope.oteam.$update(function () {
        $state.go('oteams.myManagedTeams', {teamId: $scope.oteam._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.adv.statesOfCountry = states;
        CoreService.setSelectedState($scope.oteam.address, states);
      });
    };

    $scope.loadCities = function (state) {
      LocationService.cityListOfCountry(state).then(function (cities) {
        $scope.adv.citiesOfCountry = cities;
        CoreService.setSelectedCity($scope.oteam.address, cities);
      });
    };

    $scope.loadDistricts = function (city) {
      LocationService.districtListOfCountry(city).then(function (districts) {
        $scope.adv.districtsOfCountry = districts;
        CoreService.setSelectedDistrict($scope.oteam.address, districts);
      });
    };
    
    $scope.cancel = function (){
      window.history.back();
    };
  }
]);