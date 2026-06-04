'use strict';

angular.module('core').controller('HeaderController', ['$scope', '$rootScope', '$state', 'Authentication', 'Menus', '$translate', '$locale', 'Threads', 'Users', '$timeout', '$window',
    function($scope, $rootScope, $state, Authentication, Menus, $translate, $locale, Threads, Users, $timeout, $window) {
      // Expose view variables
      $scope.$state = $state;
      $scope.authentication = Authentication;
      $scope.adv = {};

      if (Authentication.user) {

        var updateTotalUnreadCount = function() {
          $scope.newTotalMessages = $scope.newMessages + $scope.newChatMessages;
          $timeout(function() {
            $scope.$digest();
          });
        };

        var updateChatUnreadCount = function() {
          //          $scope.newChatMessages = ChatThreadStorage.countUnread();
        };

        updateChatUnreadCount();
        $rootScope.$on('loadChatThread', function() {
          updateChatUnreadCount();
          updateTotalUnreadCount();
        });
        $rootScope.$on('newChatMessageAlert', function() {
          updateChatUnreadCount();
          updateTotalUnreadCount();
        });
        /*TODO
                Threads.countUnread().then(function(newMessages) {
                  $scope.newMessages = parseInt(newMessages, 10);
                  updateTotalUnreadCount();
                });
                */
        $rootScope.$on('loadUnreadThread', function() {
          $scope.newMessages--;
          updateTotalUnreadCount();
        });
      }

      $scope.openChatModalBox = function() {
        //     ChatModalBox.open();
      };

      // Get the topbar menu
      $scope.menu = Menus.getMenu('topbar');
      $scope.tournamentMenu = Menus.getMenu('tournament-topbar');
      $scope.clubMenu = Menus.getMenu('club-topbar');
      $scope.teamMenu = Menus.getMenu('team-topbar');

      // Toggle the menu items
      $scope.isCollapsed = false;
      $scope.toggleCollapsibleMenu = function() {
        $scope.isCollapsed = !$scope.isCollapsed;
      };

      // Collapsing the menu after navigation
      $scope.$on('$stateChangeSuccess', function() {
        $scope.isCollapsed = false;
      });

      $scope.logout = function() {
        $rootScope.$emit('logout');
        $window.location.href = '/api/auth/signout';
      };

      var setLang = function(langId) {
        if (!langId) {
          langId = $translate.use();
          if (!langId) langId = $locale.id;
          if (!langId) langId = 'zh';
          langId = langId.substring(0, 2);
        }
        if (langId !== 'en' && langId !== 'zh') langId = 'zh';
        var user = Authentication.user;
        if (user && user.language !== langId) {
          user.language = langId;
          user = new Users(user);
          user.$update();
        }
        $scope.locale = langId;
        if (langId === 'zh')
            $scope.localeDisplay = '中文'; //(Chinese)
        else
            $scope.localeDisplay = 'English'; //(英语)
        $rootScope.$emit('change-lang', {langId: langId});
        $translate.use(langId);
        $locale.id = langId;
      };

      if (Authentication.user && Authentication.user.language) {
        setLang(Authentication.user.language);
      } else {
        setLang();
      }

      $scope.setEn = function() {
        setLang('en');
      };
      $scope.setZh = function() {
        setLang('zh');
      };
      $scope.search = function() { 
        $state.go($scope.searchType + '.' + 'search', {keywords: $scope.adv.keywords}) ;
      };
    }
]);
