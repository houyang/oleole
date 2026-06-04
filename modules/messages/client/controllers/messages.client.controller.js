'use strict';

// Messages controller
angular.module('messages').controller('MessagesController', ['$scope', '$rootScope', '$stateParams', '$translate', '$location', 'Authentication', 'Threads', 'Users', 'Messages', '$window', 'CoreService',
	function($scope, $rootScope, $stateParams, $translate, $location, Authentication, Threads, Users, Messages, $window, CoreService) {
  $scope.authentication = Authentication;
  $scope.messageType = 'all';
  $scope.CoreService = CoreService;
  

  $scope.loadThreadsListPage = function() {
    var query = $scope.query = $location.search(); 
    query.unread = true;
    $scope.changeMessageType = function(type) {
      $location.search('type', type);
      $scope.loadThreads();
    };
    $scope.changeUnreadFlag = function(unread) {
      $location.search('unread', unread);
      $scope.loadThreads();
    };
    if (!query.type) {
      $scope.changeMessageType('received');
    }
    if (!query.unread) {
      $scope.changeUnreadFlag('false');
    } 
    $scope.loadThreads();
  };

  $scope.loadThreads = function() {

    $scope.pagination = {
      currentPage: 1,
      pageChanged: function() { 
        Threads.query({type: $scope.query.type, page: $scope.pagination.currentPage, unread: $scope.query.unread}, function(result) {
          $scope.threads = result.data;
          $scope.pagination.perPage = result.limit;
          $scope.pagination.totalItems = result.total;
        });
      }
    };

    $scope.pagination.pageChanged();

  };

  $scope.onMessageCreate = function() {
    if ($location.search().type === undefined) {
      $location.search('type', 'user');
    }
    var type = $location.search().type;
    $scope.infoMsg = null;
    $scope.errMsg = null;
    $scope.thread = new Threads();
    $scope.thread.category = type;
    $scope.thread.receivers = [];
    $scope.message = {};
    $scope.users = [];
    $scope.showToElement = false;
    $scope.contactMethod = 'offline'; //$location.search().method === 'offline' ? 'offline' : 'online';

    if (type === 'user') {
      if ($location.search().to === undefined) {
        $scope.showToElement = true;
      } else {
        $scope.thread.receivers = [$location.search().to];
      }
    } else {
      if ($location.search().to === undefined) {
        $location.path('/');
      }
      if (type === 'oclub') {
        $scope.thread.oclub = $location.search().to;
      } else if (type === 'oteam') {
        $scope.thread.oteam = $location.search().to;
      } else if (type === 'ogame') {
        $scope.thread.ogame = $location.search().to;
      } else if (type === 'otournament') {
        $scope.thread.otournament = $location.search().to;
      }
    }

    $scope.searchUsers = function(text) {
      $scope.users = [];
      if (!text.length) {
        return;
      }

      var q = {keywords: text};
      if ($scope.contactMethod === 'online') q.online = true;

      Users.query(q, function(list) {
        list.data.forEach(function(user) {
          if (user._id === Authentication.user._id) {
            return;
          }
          $scope.users.push(user);
        });
      });
    };

    $scope.resetReceivers = function() {
      $scope.thread.receivers = [];
    };
  };

  $scope.send = function(isValid) {
    if (!isValid) {
      return;
    }

    if ($scope.contactMethod === 'offline') {
      if (!$scope.thread.subject) {
        $scope.errMsg = $translate.instant('deNoMsgSubjectRequired');
        return;
      }

      if ($location.search().type === 'user' && !$scope.thread.receivers.length) {
        $scope.errMsg = $translate.instant('deNoMsgReceiverRequired');
        return;
      }
    }

    $scope.thread.$save(function(thread, responseHeaders) { 
      Threads.addMessageToThread(thread, $scope.message).then(function(response) {
        $location.path('/messages/' + thread._id);
      });

    });
  };

  $scope.cancelSendMessage = function() {
    $window.history.back();
  };

  $scope.loadThread = function() {
    $scope.currentPage = 0;
    $scope.totalPages = 0;
    $scope.messages = [];

    $scope.loadOlder = function() { 
      if ($scope.currentPage > 1 && $scope.currentPage === $scope.totalPages) {
        return ;
      }
      Threads.get({threadId: $stateParams.threadId}, function(thread) {
        $scope.thread = thread;
        Messages.loadByThread(thread, ++$scope.currentPage)
                        .then(function(response) {
                          response.data.data.forEach(function(message) {
                            // Add message to the top
                            $scope.messages.unshift(message);
                          });
                          $scope.totalPages = Math.ceil(response.data.total / response.data.limit);
                        });
        if (!thread.isViewed) {
          $rootScope.$broadcast('loadUnreadThread');
        }
      });
    };

    $scope.reply = function() {
      if (!$scope.replyMessage) {
        $scope.errMsg = 'deReplyMsgRequired';
        return;
      }
      $scope.errMsg = null;
      Threads.addMessageToThread($scope.thread, {body: $scope.replyMessage}).then(function(response) {
        var message = response.data; 
        $scope.replyMessage = '';
        // Add message to the bottom
        $scope.messages.push(message);
      });
    };

    $scope.loadOlder();
  };
	}
]);
