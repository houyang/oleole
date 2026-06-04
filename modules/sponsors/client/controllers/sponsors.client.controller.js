'use strict';

angular.module('sponsors').controller('SponsorController', ['$scope', '$stateParams', '$state', '$window', '$location', '$translate', '$locale', 'Authentication', 'Sponsors', 'Users', 'CoreService', 'LocationService', 'SponsorService', 'CoreConstants',
  function ($scope, $stateParams, $state, $window, $location, $translate, $locale, Authentication, Sponsors, Users, CoreService, LocationService, SponsorService, CoreConstants) {
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.CoreService = CoreService;

    var loadSponsor = function (callback) {
      var onSponsorLoad = function (sponsor) {
        $scope.sponsor = sponsor;
        // $scope.sponsors =   
        if (callback)
        callback(sponsor);
      };
      if ($stateParams.sponsorId) { 
        Sponsors.get({sponsorId: $stateParams.sponsorId}, onSponsorLoad);
      }
    };

    var genQRCodePath = function (SponsorId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('sponsors.view', {SponsorId: SponsorId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;
      console.log($scope.qrCodePath);
    };

    $scope.viewSponsor = function () { 
      loadSponsor(function(sponsor) {
        genQRCodePath(sponsor._id);

        
      });
    };
    var loadLocations = function (sponsor) {
      var address = sponsor.address;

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

    $scope.newSponsor = function () {
      $scope.adv = {};
      $scope.sponsor = {
        status:'A'
      };
    };

    $scope.create = function () {
      var sponsor = new Sponsors($scope.sponsor);
      sponsor.$save(function () {
        $state.go('sponsors.view', {sponsorId: sponsor._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };
 
  
    $scope.isSponsorOwner = function () {
      if (!$scope.sponsor)
        return false;
      return $scope.sponsor.owners.some(function(owner) {
        return owner._id === Authentication.user._id;
      });
    };

    $scope.findOne = function () { 
      loadSponsor(null);
    };

    $scope.loadEditForm = function () {
      $scope.adv = {};
      loadSponsor(function (sponsor) {
        // workaround for date validation bug
        sponsor.createdDate = moment(sponsor.createdDate).format('YYYY-MM-DD');
        loadLocations(sponsor);
      });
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
          Sponsors.query(q, function (result) {
            console.log(result);
            $scope.sponsors = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();

    };

    var _sponsorsByOwner = function (ownerUserId) {
      if (!ownerUserId) {
        $scope.error = 'iNoOwner';
        return;
      }
      var q = {userId: ownerUserId};
      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () { 
          q.page = $scope.pagination.currentPage;
          SponsorService.ByOwner.get(q, function (result) {
            $scope.sponsors = result.data; 

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };
     
    $scope.sponsorsByOwner = function () {
      
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }

      return _sponsorsByOwner($scope.authentication.user._id);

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
 
    $scope.update = function () {
      $scope.sponsor.$update(function () {
        $state.go('sponsors.view', {sponsorId: $scope.sponsor._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.adv.statesOfCountry = states;
        CoreService.setSelectedState($scope.sponsor.address, states);
      });
    };

    $scope.loadCities = function (state) {
      LocationService.cityListOfCountry(state).then(function (cities) {
        $scope.adv.citiesOfCountry = cities;
        CoreService.setSelectedCity($scope.sponsor.address, cities);
      });
    };

    $scope.loadDistricts = function (city) {
      LocationService.districtListOfCountry(city).then(function (districts) {
        $scope.adv.districtsOfCountry = districts;
        CoreService.setSelectedDistrict($scope.sponsor.address, districts);
      });
    };

    // Remove existing sponsor
    $scope.remove = function(sponsor, index) {

      var confirm = $window.confirm($translate.instant( 'qDeleteSponsor'));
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
        return Sponsors.remove({sponsorId: sponsor._id}, function() {
          $scope.sponsors.splice(index, 1);
        }, errorHandler);
      }


      $scope.sponsor.$remove(function() {
        $state.go('sponsors.mymanaged');
      }, errorHandler);
    };
        
    $scope.cancel = function (){
      $window.history.back();
    };
  }
]);