'use strict';
var app = angular.module('core');

app.controller('MapController', ['$scope', '$rootScope', '$document', '$state', 'Authentication', 'Menus', '$translate', '$locale', 'Users', '$timeout', '$location', '$window', '$sce',
    function($scope, $rootScope, $document, $state, Authentication, Menus, $translate, $locale, Users, $timeout, $location, $window, $sce) {

      var trustSrc = function(src) {
        return $sce.trustAsResourceUrl(src);
      };
     
      var _getBaiduMapURL = function(address) {
      
        var url = $location.protocol() + '://' + $location.host() + ':' + $location.port() ;
        url += '/modules/core/views/templates/view-baidumap.template.html?address=';
        
        if (!address) {
          $scope.mapUrl = trustSrc(url);
          return $scope.mapUrl;
        }

        url += encodeURIComponent((address.state ? address.state.state : '') +
                    (address.city ? (' ' + address.city.city) : '') +
                    (address.streetAddress ? (',' + address.streetAddress) : '') +
                    (address.zipcode ? (',' + address.zipcode) : ''));

        url += '&city=' + encodeURIComponent($scope.address && address.city ? address.city.city : '');
        $scope.mapUrl = trustSrc(url); 

        // $document.getElementById('bdMapFrame').src = $scope.mapUrl;
        return $scope.mapUrl;
      };
      
      $scope.getMapURL = function() {
        return _getBaiduMapURL($scope.address);
      };
      
      $scope.getMapLink = function (address) {
        
        if (address.country === 'CHN'){
          return _getBaiduMapURL(address);
        }
        else{
          var url = 'https://www.google.com/maps/place/';
          url += encodeURIComponent(
              (address.streetAddress ? ( address.streetAddress) : '') +
              (address.city ? (',' + address.city.city) : '') +
              (address.state ? ',' +address.state.state : '') +
              (address.zipcode ? (' ' + address.zipcode) : ''));
        }
       
      };
      
      $scope.getQQMapURL = function() {
        var url = $location.protocol() + '://' + $location.host() + ':' + $location.port() ;
        url += '/modules/core/views/templates/view-qqmap.template.html?address=';
        if (!$scope.address) {
          $scope.mapUrl = trustSrc(url);
          return $scope.mapUrl;
        }

        var address = $scope.address;
        url += encodeURIComponent((address.state ? address.state.state : '') +
                    (address.city ? (', ' + address.city.city) : '') +
                    (address.streetAddress ? (',' + address.streetAddress) : '') +
                    (address.zipcode ? (',' + address.zipcode) : ''));

        url += '&city=' + encodeURIComponent($scope.address && address.city ? address.city.city : '');
        $scope.mapUrl = trustSrc(url); 

        // $document.getElementById('bdMapFrame').src = $scope.mapUrl;
        return $scope.mapUrl;
      };
    }
]);
