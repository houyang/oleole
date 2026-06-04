'use strict';

// Setting up route
angular.module('users').config(['$stateProvider',
  function ($stateProvider) {
    // Users state routing
    $stateProvider.
      state('home', {
        url: '/',
        templateUrl: 'modules/core/views/home.client.view.html'
      }).

      state('settings', {
        abstract: true,
        url: '/settings',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/settings.client.view.html'
      }).
      state('myhome', {
        url: '/myhome',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/myhome.client.view.html'
      }).
      state('settings.profile', {
        url: '/profile',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/edit-profile.client.view.html'
      }).
      state('settings.roles', {
        url: '/roles',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/edit-roles.client.view.html'
      }).
      state('settings.userinfo', {
        url: '/userinfo',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/edit-info.client.view.html'
      }).
      state('settings.wechat', {
        url: '/wechat',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/change-wechat.client.view.html'
      }).
      state('settings.qq', {
        url: '/qq',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/change-qq.client.view.html'
      }).
      state('settings.cellphone', {
        url: '/cellphone',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/change-cellphone.client.view.html'
      }).
      state('settings.verify-email', {
        url: '/verify-email',
        templateUrl: 'modules/users/views/settings/verify-email.client.view.html'
      }).
      state('settings.email', {
        url: '/email',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/change-email.client.view.html'
      }).
      state('settings.password', {
        url: '/password',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/change-password.client.view.html'
      }).
      state('settings.resetpassword', {
        url: '/resetpassword',
        templateUrl: 'modules/users/views/settings/recover-password.client.view.html'
      }).
      state('settings.accounts', {
        url: '/accounts',
        templateUrl: 'modules/users/views/settings/manage-social-accounts.client.view.html'
      }).
      state('settings.picture', {
        url: '/picture',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/settings/change-profile-picture.client.view.html'
      }).
      state('authentication', {
        abstract: true,
        url: '/authentication',
        templateUrl: 'modules/users/views/authentication/authentication.client.view.html'
      }).
      state('authentication.signup', {
        url: '/signup?role',
        templateUrl: 'modules/users/views/authentication/signup.client.view.html'
      }).
      state('authentication.signin', {
        url: '/signin?redirectUrl',
        templateUrl: 'modules/users/views/authentication/signin.client.view.html'
      }).
      state('authentication.recoverusername', {
        url: '/recoverusername',
        templateUrl: 'modules/users/views/settings/recover-username.client.view.html'
      }).
      state('password', {
        abstract: true,
        url: '/password',
        template: '<ui-view/>'
      }).
      state('password.forgot', {
        url: '/forgot',
        templateUrl: 'modules/users/views/password/forgot-password.client.view.html'
      }).
      state('password.reset', {
        abstract: true,
        url: '/reset',
        template: '<ui-view/>'
      }).
      state('password.reset.invalid', {
        url: '/invalid',
        templateUrl: 'modules/users/views/password/reset-password-invalid.client.view.html'
      }).
      state('password.reset.success', {
        url: '/success',
        templateUrl: 'modules/users/views/password/reset-password-success.client.view.html'
      }).
      state('password.reset.form', {
        url: '/:token',
        templateUrl: 'modules/users/views/password/reset-password.client.view.html'
      }).
      state('email-verification', {
        abstract: true,
        url: '/email-verification',
        template: '<ui-view/>'
      }).
      state('email-verification.confirm', {
        url: '/confirm/:token',
        templateUrl: 'modules/users/views/email-verification/confirm.client.view.html'
      }).
      state('email-verification.invalid', {
        url: '/invalid',
        templateUrl: 'modules/users/views/email-verification/invalid.client.view.html'
      }).
      state('users', {
        abstract: true,
        url: '/users',
        data: {
          roles: ['user']
        },
        template: '<ui-view/>'
      }).
      state('users.bulk-add', {
        url: '/bulk-add/:targetType/:target?oteam',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/bulk-add.client.view.html'
      }).
      state('users.add', {
        url: '/add/:targetType/:target',
        data: {
          roles: ['user']
        },
        templateUrl: 'modules/users/views/add.client.view.html'
      });
  }
]);
