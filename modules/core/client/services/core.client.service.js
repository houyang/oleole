'use strict';

//Time Preference service
angular.module('core').service('CoreService',
    ['localStorageService', 'Authentication','LocationService', function(localStorageService, Authentication, LocationService) {
      function downloadData(data, filename) {
    
        if (!data) return; //no data 
        var oneline = null;
        var csvContent = '';
        data.forEach(function(row, index){ 

          oneline = row.join(',');
          csvContent += index < data.length ? oneline+ '\n' : oneline;
        }); 
        
        var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
       
        if (navigator.msSaveBlob) {  
          navigator.msSaveBlob(blob, filename);
        } else {
          var link = document.createElement('a');
          if (link.download !== undefined) { 
                 
            var url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        }
        
      }
      function isSmallScreen() {
        if(window.innerWidth <= 800 && window.innerHeight <= 600) {
          return true;
        } else {
          return false;
        }
      }
      function hydrateToResource(resource, storageName) {
        var model = localStorageService.get(storageName);
        if (!model) return;
        for (var prop in model) {
          if (model.hasOwnProperty(prop)) {
            resource[prop] = model[prop];
          }
        }
      }

      function cloneLocation(address) {

      }
      
      function setSelectedState(address, states) {
        if (!address || !address.state || !address.state._id) {
          return;
        }
        states.forEach(function(state) {
          if (state._id === address.state._id) {
            address.state = state;
          }
          if (address.selectedState && state._id === address.selectedState._id) {
            address.selectedState = state;
          }
        });
      }

      function setSelectedCity(address, cities) {
        if (!address || !address.city) return;
        cities.forEach(function(city) {
          if (city._id === address.city._id) {
            address.city = city;
          }

          if (address.selectedCity && city._id === address.selectedCity._id) {
            address.selectedCity = city;
          }
        });
      }

      function setSelectedDistrict(address, districts) {
        if (!address || !address.district) return;
        districts.forEach(function(district) {
          if (district._id === address.district._id) {
            address.district = district;
          }

          if (address.selectedDistrict && district._id === address.selectedDistrict._id) {
            address.selectedDistrict = district;
          }
        });
      }

      function nearby() {
        var user = Authentication.user;
        var q = {};
        if (user && user.address) {
          var address = user.address;
          if (address.country) {
            q.country = address.country;
          }
          if (address.state) {
            q.state = address.state;
          }
          if (address.city) {
            q.city = address.city;
          }
          if (address.district) {
            q.district = address.district;
          }
        } else {
          q.country = 'CHN';
        } 
        return q;
      }

      function setLocationSelected(source, query) {
        if (query.country) {
          source.selectedCountry = query.country;
          source.selectedState = query.state;
          LocationService.stateListOfCountry(source.selectedCountry).then(function(states) {
            source.statesOfCountry = states;
            //SetSelectedState(source, states);
          });
        }

        if (query.state) {

          source.selectedCity = query.city;
          LocationService.cityListOfCountry(query.state._id).then(function(cities) {
            source.citiesOfCountry = cities;
            //SetSelectedCity(source, cities);
          });

        }
        if (query.city) {
          source.selectedDistrict = query.district;
          LocationService.districtListOfCountry(query.city._id).then(function(districts) {
            source.districtsOfCountry = districts;
            //SetSelectedDistrict(source, districts);
          });

        }

        if (query.district) {
          source.selectedDistrict = query.district;
        }

      }

      function objectIds(users) {
        if (users) {
          var userIds = [];
          users.forEach(function(user) {
            userIds.push(user._id);
          });

          return userIds;
        }
        return null;
      }

      return {
        downloadData:downloadData,
        isSmallScreen:isSmallScreen,
        hydrate: hydrateToResource,
        getIdsFromUserInfo: objectIds,
        nearby: nearby,
        setLocationSelected: setLocationSelected,
        setSelectedState: setSelectedState,
        setSelectedCity: setSelectedCity,
        setSelectedDistrict: setSelectedDistrict,
        //max num of results for pagination
        maxItems: 200
      };
    }]
).factory('$translateAdv', ['$translate', function($translate) {
  return function(translationId) {
    return $translate(translationId).then(function(translation) {
      return translation;
    }, function(translationId) {
      return translationId;
    });
  };
}]).service('CoreConstants', function() {
    var define = function (obj, name, value) {
      Object.defineProperty(obj, name, {
        value: value,
        enumerable: true
      });
    };

    this.errorCodes = {};
    define(this.errorCodes, 'DEPENDENTS_EXIST', 17096);
  });
