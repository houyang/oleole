'use strict';

angular.module('ofields').controller('OfieldController', ['$scope', '$stateParams', '$state', '$location', '$translate', '$locale', 'Authentication', 'Sponsors', 'Ofields', 'Oteams', 'Users', 'Oplayers', 'CoreService', 'LocationService', 'OteamService','OgameService', 'OclubService',
  function ($scope, $stateParams, $state, $location, $translate, $locale, Authentication, Sponsors, Ofields, Oteams, Users, Oplayers, CoreService, LocationService, OteamService, OgameService, OclubService) {
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.CoreService = CoreService;

    var loadField = function (callback) {
      var onFieldLoad = function (ofield) {
        $scope.ofield = ofield; 
        if (callback)
        callback(ofield);
      };
      if ($stateParams.fieldId) { 
        Ofields.get({fieldId: $stateParams.fieldId}, onFieldLoad);
      }
    };

    var genQRCodePath = function (fieldId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('ofields.view', {fieldId: fieldId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url; 
    };

    $scope.viewField = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadField(function(ofield) {
        genQRCodePath(ofield._id);

        /*if (Authentication.isPlayer()) {
          //TODO
          OcmemberService.findMembership(ofield._id)
            .then(function(response) {
              $scope.otmember = response.data;
            });
        */
      });
    };
    var loadLocations = function (ofield) {
      var address = ofield.address;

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

    $scope.new = function () {
      $scope.adv = {};
      $scope.ofield = {
        grassType:'G',
        length: '100 - 120 yards',
        width:'60 - 80 yards'
      };
    };

    $scope.create = function () {
      var ofield = new Ofields($scope.ofield);
      ofield.$save(function () {
        $state.go('ofields.view', {fieldId: ofield._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    $scope.isFieldOwner = function () {
      if (!$scope.ofield || !$scope.ofield.owner)
          return false; 
      return $scope.ofield.owner === Authentication.user._id || $scope.ofield.owner._id === Authentication.user._id;
    };


    $scope.findOne = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadField(function(ofield) {
        /*if ($scope.isPlayer) {
          //TODO
          OtmemberService.findMembership(ofield._id)
            .then(function(response) {
              $scope.otmember = response.data;
            });
            
        }*/
      });
    };

    $scope.loadEditForm = function () {
      $scope.adv = {};
      loadField(function (ofield) {
        // workaround for date validation bug
        ofield.createdDate = moment(ofield.createdDate).format('YYYY-MM-DD');
        loadLocations(ofield);
      });
    };


    $scope.searchFields = function () {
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
          Ofields.query(q, function (result) { 
            $scope.ofields = result.data;
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();

    };


    $scope.update = function () {
          $scope.ofield.$update(function () {
            $state.go('ofields.view', {fieldId: $scope.ofield._id});
          }, function (errorResponse) {
            $scope.error = errorResponse.data.message;
          });
        };

    $scope.loadStates = function (country) {
          LocationService.stateListOfCountry(country).then(function (states) {
            $scope.adv.statesOfCountry = states;
            CoreService.setSelectedState($scope.ofield.address, states);
          });
        };

    $scope.loadCities = function (state) {
          LocationService.cityListOfCountry(state).then(function (cities) {
            $scope.adv.citiesOfCountry = cities;
            CoreService.setSelectedCity($scope.ofield.address, cities);
          });
        };

    $scope.loadDistricts = function (city) {
          LocationService.districtListOfCountry(city).then(function (districts) {
            $scope.adv.districtsOfCountry = districts;
            CoreService.setSelectedDistrict($scope.ofield.address, districts);
          });
        };
        
    $scope.cancel = function (){
      window.history.back();
    };
  }
]);