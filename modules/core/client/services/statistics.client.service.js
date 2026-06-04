'use strict';
angular.module('core').factory('Statistics',['$resource',
    function($resource) {
      return $resource('api/statistics');
    }
]);
