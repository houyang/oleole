'use strict';
angular.module('core').factory('BarcodeService',['$resource',
    function($resource) {
      return $resource('api/barcode', {bcText: '@bcText'}) ;
    }
]);
