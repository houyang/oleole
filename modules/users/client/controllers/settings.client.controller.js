'use strict';

angular.module('users').controller('SettingsController', ['$scope', '$filter', '$state', '$http', '$location', '$translate', 'Users', 'Authentication', 'LocationService', '$window', 'CoreService',
  function ($scope, $filter, $state, $http, $location, $translate, Users, Authentication, LocationService, $window, CoreService) {
    $scope.user = Authentication.user;

    // If user is not signed in then redirect back home
    //if (!$scope.user) $location.path('/');

    $scope.adv = {};
    $scope.dt = {};
    $scope.dt.dateFormat = 'yyyy-MM-dd';

    $scope.supportedRoles = Authentication.getFuncRoleAndNames(); 
    // Check if there are additional accounts
    $scope.hasConnectedAdditionalSocialAccounts = function (provider) {
      for (var i in $scope.user.additionalProvidersData) {
        return true;
      }
      return false;
    };

    function loadLocations(user) {
      var address = user.address;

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

    }
    $scope.openCalendar = function(e, prop) {
      e.preventDefault();
      e.stopPropagation();

      $scope.isOpen[prop] = true;
    };

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.adv.statesOfCountry = []; 
        states.forEach(function(state){
          $scope.adv.statesOfCountry.push({_id: state._id, state: state.state});
        });
          
        if (($state.is('settings.userinfo') || $state.includes('setup-wizard')) && $scope.user.address) {
          CoreService.setSelectedState($scope.user.address, states);
        }
      });
    };

    $scope.loadCities = function (state) {
      LocationService.cityListOfCountry(state).then(function (cities) {
         
        $scope.adv.citiesOfCountry = []; 
        cities.forEach(function(city){
          $scope.adv.citiesOfCountry.push({_id: city._id, city: city.city});
        });
        if (($state.is('settings.userinfo') || $state.includes('setup-wizard')) && $scope.user.address) {
          CoreService.setSelectedCity($scope.user.address, cities);
        }
      });
    };

    $scope.loadDistricts = function (city) {
      LocationService.districtListOfCountry(city).then(function (districts) {
        $scope.adv.districtsOfCountry = districts;
        if (($state.is('settings.userinfo') || $state.includes('setup-wizard')) && $scope.user.address) {
          CoreService.setSelectedDistrict($scope.user.address, districts);
        }
      });
    };

    // Check if provider is already in use with current user
    $scope.isConnectedSocialAccount = function (provider) {
      return $scope.user.provider === provider || Authentication.user.additionalProviders.indexOf(provider) > -1;
    };

    // Remove a user social account
    $scope.removeUserSocialAccount = function (provider) {
      $scope.success = $scope.error = null;

      $http.delete('/api/users/accounts', {
        params: {
          provider: provider
        }
      }).success(function (response) {
        // If successful show success message and clear form
        $scope.success = true;
        $scope.user = Authentication.user = response;
      }).error(function (response) {
        $scope.error = response.message;
      });
    };

    $scope.initProfile = function () {
      $scope.submitted = false;
      if (!$scope.user.address) {
        $scope.user.address = {};
        $scope.user.address.country = 'USA';
      }
      //bulk load user with UTC date for birthdate
      if (!$scope.user.birthday) {
        $scope.user.birthday = $filter('date')($scope.dt.maxDate, $scope.dt.dateFormat, 'UTC');
      } else {  
        $scope.user.birthday = $filter('date')($scope.user.birthday, $scope.dt.dateFormat, 'UTC'); 
      }
      loadLocations($scope.user);

    };
    // Update a user profile
    $scope.updateUserProfile = function (isValid, wizard) { 
       
      if (isValid) {
        $scope.success = null;
        $scope.error = null;

        var user = new Users($scope.user);
        user.$update(function (response) {
          $scope.success = true; 
          $scope.infoMsg = 'iUserProfileSaved'; 
          Authentication.user = response;
          if (wizard) $scope.$emit('wizard-nextstep');
        }, function (response) {
          $scope.error = response.data.message;
        });
      } else { 
        $scope.submitted = true;

      }
    };
    // Update a user roles
    $scope.updateUserRoles = function (isValid) {
      if (isValid) {
        $scope.success = $scope.error = null;
        var user = new Users($scope.user);

        user.$update(function (response) {
          $scope.success = true;
          Authentication.user = response;
        }, function (response) {
          $scope.error = response.data.message;
        });
      } else {
        $scope.submitted = true;
      }
    };

    $scope.dt.disabled = function (date, mode) {
      return false;
    };
    $scope.dt.toggleMax = function () {
      var maxDate = new Date();
       
      maxDate.setFullYear(maxDate.getFullYear() - 7);
      
      maxDate = $filter('date')(maxDate, $scope.dt.dateFormat);
      $scope.dt.maxDate = maxDate;
    };

    $scope.dt.toggleMin = function () {
      var minDate = new Date();
      minDate.setFullYear(minDate.getFullYear() - 150);
      minDate = $filter('date')(minDate, $scope.dt.dateFormat);
      $scope.dt.minDate = minDate;
    };
    $scope.dt.toggleMax();
    $scope.dt.toggleMin();

    $scope.dt.openDatePicker = function ($event) {
      $event.preventDefault();
      $event.stopPropagation();

      $scope.dt.datePickerOpened = true;
    };

    $scope.dt.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };

    $scope.requestCellphoneVerificationToken = function () {
      $http.post('/api/users/me/cellphone', {cellphone: $scope.cellphone})
        .success(function (data) {
          $scope.errMsg = data.message;
        });
    };

    $scope.requestEmailVerificationToken = function (isValid) {
      if (!isValid) return;

      if (Authentication.user.provider === 'local' && !$scope.password.length) {
        $scope.passwordError = true;
        return;
      }
      $scope.passwordError = false;

      $http.post('/api/users/me/email', {email: $scope.email, password: $scope.password})
        .success(function (data) {
          $scope.infoMsg = data.message;
          $scope.errMsg = null;
        })
        .error(function (err) {
          $scope.infoMsg = null;
          $scope.errMsg = err.message;
        });
    };

    $scope.verifyEmail = function (isValid) {

      if (!isValid) return;
      $http.post('/api/users/me/verify-email', {
        email: $scope.currentEmail,
        verificationToken: $scope.verificationToken
      })
        .success(function (data) {
          $scope.infoMsg = data.message;
          $scope.errMsg = null;
        })
        .error(function (err) {
          $scope.infoMsg = null;
          $scope.errMsg = err.message;
        });
    };

    $scope.requestEmailVerificationToken = function () {
      $http.post('/api/users/me/request-email-verification-code', {email: $scope.currentEmail})
        .success(function (data) {
          $scope.infoMsg = data.message;
          $scope.errMsg = null;
        })
        .error(function (err) {
          $scope.errMsg = err.message;
          $scope.infoMsg = null;
        });
    };

    $scope.updateCellphone = function () {
      $http.post('/api/users/me/cellphone', {cellphone: $scope.cellphone, verificationToken: $scope.verificationToken})
        .success(function (data) {
          $scope.infoMsg = 'Cellphone updated';
        })
        .error(function (data) {
          $scope.errMsg = data.message;
        });
    };

    $scope.initializeChangeEmail = function () {
      $scope.password = '';
      $scope.currentEmail = $scope.user.email;
    };

    $scope.wechatInit = function () {
      $scope.wechatKey = '';
    };

    $scope.verifyWechat = function () {

      if (Authentication.user.provider === 'local' && !$scope.wechatKey.length) {

        return;
      }
      $http.post('/api/users/me/wechat-verification', {username: $scope.user.username, wechatKey: $scope.wechatKey})
        .success(function (data) {
          $scope.infoMsg = $translate.instant(data.message);
          $scope.errMsg = null;
        })
        .error(function (err) {
          $scope.errMsg = $translate.instant(err.message);
          $scope.infoMsg = null;
        });
    };

    $scope.updateEmail = function (wizard) {

      $http.post('/api/users/me/email', {email: $scope.email, verificationToken: $scope.verificationToken})
        .success(function (data) {
          $scope.infoMsg = data.message;
          $scope.errMsg = null;
          if (wizard) $scope.$emit('wizard-nextstep');
        })
        .error(function (err) {
          $scope.errMsg = err.message;
          $scope.infoMsg = null;
        });
    };

    $scope.resendVerificationEmail = function () {
      $http.post('/api/users/me/email-verification', {})
        .success(function (data) {
          $scope.infoMsg = $translate.instant(data.message);
          $scope.errMsg = null;
        })
        .error(function (err) {
          $scope.errMsg = err.data.message;
          $scope.infoMsg = null;
        });
    };
    $scope.gotoDefaultPage = function () {
      var url = null;
      var defaultRole = $scope.user.defaultRole;
      switch(defaultRole) {
        case 'player':
          url = 'oplayers.myhome';
          break;
        case 'referee':
          url = 'oreferees.myhome';
          break;
        case 'coach':
          url = 'ocoachs.myhome';
          break;
        case 'director':
          url = 'otournaments.managedTournaments';
          break;  
        case 'manager':
          url = 'oteams.myManagedTeams';
          break; 
      }
      $state.go( url);
    };
    $scope.getAccountStatus = function () { 
      $http.get('/api/users/me/account-status')
        .success(function (data) { 
          $scope.accountStatus = data;
          $scope.errMsg = null; 
          
        })
        .error(function (err) {
          $scope.errMsg = err.data.message;
          $scope.infoMsg = null;
        });
    };
    $scope.back = function () {
      $window.history.back();
    };
    $scope.gotoSetup = function () {
      $state.go('setup-wizard.' + $scope.user.defaultRole);
    };
  }
]);
