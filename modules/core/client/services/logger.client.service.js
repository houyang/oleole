'use strict';

angular.module('core').service('logger', ['$http', '$window',
    function($http, $window) {
      var levels = ['fatal', 'error', 'warn', 'info', 'debug', 'trace'];
      var logs = [];
      var consoleLog = function(level, message) {
        if (level === 'fatal') level = 'error';
        if (level === 'trace') return console.trace(message);
        console[level](level + ': ' + message);
      };
      this.log = function(level, message) {
        if (levels.indexOf(level) === -1) {
          throw new Error('Invalid log level, ' + level);
        }
        if (level === 'trace') {
          if (!message.stack) message = new Error(message);
          message = message.stack;
        }
        consoleLog(level, message);
        if (appEnv !== 'production') return;
        logs.push({level: level, message: message});
      };
      var _this = this;
      levels.forEach(function(level) {
        _this[level] = function(message) {
          _this.log(level, message);
        };
      });
      if ($window.appEnv !== 'production') return;
      $window.setInterval(function() {
        if (!logs.length) return;
        $http.post('/api/logs/', logs);
        logs = [];
      }, 60000);
    }
]);
