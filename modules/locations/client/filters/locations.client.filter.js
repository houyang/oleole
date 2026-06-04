/* 
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
'use strict';
angular.module('locations', []).filter('mapUrl', function() {
  return function(address) { 
    var url;
    if (!address) {
      return '';
    }
    if (address.country === 'CHN'){
      url = '/modules/core/views/templates/view-baidumap.template.html?address=';
      url += encodeURIComponent((address.state ? address.state.state : '') +
                  (address.city ? (' ' + address.city.city) : '') +
                  (address.streetAddress ? (',' + address.streetAddress) : '') +
                  (address.zipcode ? (',' + address.zipcode) : ''));

      url += '&city=' + encodeURIComponent( address.city ? address.city.city : '');
            
    }
    else{
      url = 'https://www.google.com/maps/place/';
      url += encodeURIComponent(
          (address.streetAddress ? ( address.streetAddress) : '') +
          (address.city ? (',' + address.city.city) : '') + 
          (address.state ? (',' + address.state.state) : '') +
          (address.zipcode ? (' ' + address.zipcode) : ''));
    }
        
    return url; 
  };
});
