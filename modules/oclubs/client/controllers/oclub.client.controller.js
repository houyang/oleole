'use strict';

angular.module('oclubs').controller('OclubController', ['$scope', '$stateParams', '$state', '$window', '$location', '$translate', '$locale', 'Authentication', 'Oclubs', 'Sponsors', 'Ofields', 'Oteams', 'Users', 'Oplayers', 'CoreService', 'LocationService', 'OteamService','OgameService', 'OclubService', 'Ocmembers', 'OcmemberService', 'CoreConstants',
  function ($scope, $stateParams, $state, $window, $location, $translate, $locale, Authentication, Oclubs, Sponsors, Ofields, Oteams, Users, Oplayers, CoreService, LocationService, OteamService, OgameService, OclubService, Ocmembers, OcmemberService, CoreConstants) {
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.CoreService = CoreService;
    $scope.$state = $state;

    var loadClub = function (callback) {
      var onClubLoad = function (oclub) {
        $scope.oclub = oclub;
        $scope.sponsors = $scope.oclub.sponsors; 
        if (callback)
        callback(oclub);
      };
      if ($stateParams.clubId) { 
        Oclubs.get({clubId: $stateParams.clubId}, onClubLoad);
      }
    };

    var genQRCodePath = function (clubId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('oclubs.view', {clubId: clubId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url; 
    };

    $scope.viewClub = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadClub(function(oclub) {
        genQRCodePath(oclub._id);

        /*if (Authentication.isPlayer()) {
          //TODO
          OcmemberService.findMembership(oclub._id)
            .then(function(response) {
              $scope.otmember = response.data;
            });
        */
      });
    };
    var loadLocations = function (oclub) {
      var address = oclub.address;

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

    $scope.newClub = function () {
      $scope.adv = {};
      $scope.oclub = {
        managers: [$scope.authentication.user],
        sponsors: []
      };
    };
    $scope.validate = function () {
      if (!$scope.oclub.managers || $scope.oclub.managers.length === 0) {
        $scope.errMsg = 'iClubManagerRequired';
        return false;
      }
      return true;
    };
    $scope.create = function () {
      if (!$scope.validate())
        return;
      var oclub = new Oclubs($scope.oclub);
      oclub.$save(function () {
        $state.go('oclubs.view', {clubId: oclub._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.isClubPlayer = function () {
      if (!$scope.otcmember) return false;
      //todo
      return true; //$scope.ocmember.status === OtmemberConstants.STATUS_ACTIVE;
    };

    $scope.canApply = function() {
      if (!$scope.ocmember) return true;

      return true; //$scope.ocmember.status === OtmemberConstants.STATUS_DEACTIVE;
    };

    $scope.hasApplied = function() {
      if (!$scope.ocmember) return false;

      return true; //$scope.ocmember.status === OtmemberConstants.STATUS_APPLIED;
    };
    $scope.isClubManager = function () {
      if (!$scope.oclub)
        return false;
      
      return $scope.oclub.managers.some(function(manager) {
        return manager._id === Authentication.user._id;
      });
    };

    $scope.isClubCoach = function () {
      if (!$scope.oclub)
        return false;
      return $scope.oclub.coaches.some(function(coach) {
        return coach._id === Authentication.user._id;
      });
    };

    $scope.findOne = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadClub(function(oclub) {
        /*if ($scope.isPlayer) {
          //TODO
          OtmemberService.findMembership(oclub._id)
            .then(function(response) {
              $scope.otmember = response.data;
            });
            
        }*/
      });
    };

    $scope.loadEditForm = function () {
      $scope.adv = {};
      loadClub(function (oclub) {
        // workaround for date validation bug
        oclub.createdDate = moment(oclub.createdDate).format('YYYY-MM-DD');
        loadLocations(oclub);
      });
    };

    $scope.getMyCoachedClubs = function () {
      //TODO
      $scope.coachedClubs = [];

    };

    $scope.search = function () {
      var q = {};
      if ($stateParams.keywords)
        $scope.adv.keywords = $stateParams.keywords;
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      }
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          Oclubs.query(q, function (result) { 
            $scope.oclubs = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();

    };

    var clubsByManager = function (managerUserId) {
      if (!managerUserId) {
        $scope.error = 'iNoManager';
        return;
      }
      var q = {managerUserId: managerUserId};
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          OclubService.ByManager.get(q, function (result) {
            $scope.oclubs = result.data; 

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    var clubsByCoach = function () {
      //TODO
      /*
      var q = {status: OtmemberConstants.STATUS_ACTIVE};
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          q.page = $scope.pagination.currentPage;
          OcmemberService.affiliatedClubs.query(q, function(result) {
            $scope.oclubmembers = result.data;
            $scope.oclubs = [];
            for (var i = 0; i < $scope.oclubmembers.length; i++){
              $scope.oclubs.push($scope.oclubmembers[i].team);
            }
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          });
        }
      };
      $scope.pagination.pageChanged();
      */
    };
    var clubsByPlayer = function () {
      //TODO
      /*
      varclubsByManager q = {status: OtmemberConstants.STATUS_ACTIVE};
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          q.page = $scope.pagination.currentPage;
          OcmemberService.affiliatedClubs.query(q, function(result) {
            $scope.oclubmembers = result.data;
            $scope.oclubs = [];
            for (var i = 0; i < $scope.oclubmembers.length; i++){
              $scope.oclubs.push($scope.oclubmembers[i].team);
            }
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          });
        }
      };*/
      $scope.pagination.pageChanged();
    };


    $scope.teams = {};
    $scope.teams.selectedTeams = [];

    $scope.searchTeams = function(keyword){

      if (!keyword) {
        return;
      }
      var q = {};
      q.keywords = $scope.adv.keywords;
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

    function spliceArray(arrayList, objectToSplice) {
      for (var i in arrayList) {
        if (arrayList [i] === objectToSplice) {
          arrayList.splice(i, 1);
          // decrement the pagination total counter
          $scope.pagination.totalItems--;
        }
      }
    }


    $scope.addTeamToClub = function() {
      console.log($scope.teams);
      if(!$scope.teams.selectedTeams.length) {
        return;
      }

      var teams = $scope.teams.selectedTeams.map(function(team) {
        return team._id;
      });

      OteamService.ByClub.save({clubId: $scope.oclub._id}, {teams: teams}, function(response) {
        $state.go('oclubs.teams', {clubId: $scope.oclub._id});
        $scope.oteams.push($scope.teams.selectedTeams);

      }, function(err) {
        $scope.error = err.message;
      });

    };

    $scope.removeTeamFromClub = function(team) {
      if(!team) {
        return;
      }

      OteamService.ByClub.update({clubId: $scope.oclub._id}, {team: team._id}, function(response) {
        $state.go('oclubs.teams', {clubId: $scope.oclub._id});
        spliceArray($scope.oteams, team);
      }, function(err) {
        $scope.error = err.message;
      });
    };

 
    var teamsByClub = function (clubId) {
      if (!clubId) {
        $scope.error = 'iNoClub';
        return;
      }
      var q = {clubId: clubId};
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          OteamService.ByClub.get(q, function (result) {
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

    $scope.findTeamOfClub = function() {
      var clubId = $stateParams.clubId;
      loadClub(null);
      teamsByClub(clubId);
    };
    var gamesByClub = function (clubId) {
      if (!clubId) {
        $scope.error = 'iNoClub';
        return;
      }
      var q = {clubId: clubId};
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
         
          q.page = $scope.pagination.currentPage;
          OgameService.ByClub.get(q, function (result) {
            $scope.ogames = result.data;
          

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    $scope.findGameOfClub = function() {
      var clubId = $stateParams.clubId;
      loadClub(null);
      gamesByClub(clubId);
    };

    $scope.myPlayedClubs = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }
      return clubsByPlayer();

    };


    $scope.myCoachedClubs = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }

      return clubsByCoach($scope.authentication.user._id);

    }; 

    $scope.myManagedClubs = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }

      return clubsByManager($scope.authentication.user._id);

    }; 
    $scope.joinClub = function () {

      OcmemberService.apply($scope.oclub._id)
        .then(function(response) {
          $scope.ocmember = response.data;
        });
    };
    
    $scope.quitClub = function () {
      OcmemberService.deactivate($scope.ocmember._id)
          .then(function(response) {
            $scope.ocmember = response.data;
          });
    };

    $scope.cancelApplication = function() {
      Ocmembers.remove({ ocmemberId: $scope.ocmember._id }, function() {
        $scope.ocmember = null;
      });
    };

    // Remove existing Division
    $scope.remove = function(oclub, index) {

      var confirm = $window.confirm($translate.instant( 'qDeleteOclub'));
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
        Oclubs.remove({clubId: oclub._id}, function() {
          $scope.oclubs.splice(index, 1);
        }, errorHandler);
      }


      $scope.oclub.$remove(function() {
        $state.go('oclubs.mymanaged', {clubId: $scope.oclub._id});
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
        if (!$scope.oclub[prop] || !$scope.oclub[prop].length || !multiple) {
          $scope[prop] = resources.data;
          return;
        }

        // if multiple inputs allowed
        // we need check if the option is already selected
        resources.data.forEach(function (resource) {
          if ($scope.oclub[prop].indexOf(resource._id) > -1)
          return;

          $scope[prop].push(resource);
        });
      });
    };

    $scope.searchSponsors = function (text) {
      search(Sponsors, 'sponsors', text);
    };

    $scope.searchManagers = function (text) {
      search(Users, 'managers', text);
    };

    $scope.searchOfields = function (text) {
      search(Ofields, 'ofields', text, false);
    };

    $scope.searchOclub = function (text) {
      search(Oclubs, 'oclubs', text, false);
    };

    $scope.searchHeadCoach = function (text) {
      search(Users, 'headCoaches', text, false);
    };

    $scope.searchCoaches = function (text) {
      search(Users, 'coaches', text);
    };

    $scope.searchCaptains = function (text) {
      search(Oplayers, 'captains', text);
    };

    $scope.update = function () {
      if (!$scope.validate())
        return;
      $scope.oclub.$update(function () {
        $state.go('oclubs.view', {clubId: $scope.oclub._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.adv.statesOfCountry = states;
        CoreService.setSelectedState($scope.oclub.address, states);
      });
    };

    $scope.loadCities = function (state) {
      LocationService.cityListOfCountry(state).then(function (cities) {
        $scope.adv.citiesOfCountry = cities;
        CoreService.setSelectedCity($scope.oclub.address, cities);
      });
    };

    $scope.loadDistricts = function (city) {
      LocationService.districtListOfCountry(city).then(function (districts) {
        $scope.adv.districtsOfCountry = districts;
        CoreService.setSelectedDistrict($scope.oclub.address, districts);
      });
    };
        
    $scope.cancel = function (){
      $window.history.back();
    };
  }
]);