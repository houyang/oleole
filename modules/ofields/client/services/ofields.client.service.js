'use strict';

angular.module('ofields').factory('Ofields', ['$resource',
  function($resource) {
    return $resource('/api/ofields/:fieldId', {fieldId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]);
