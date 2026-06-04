'use strict';

angular.module('core').service('JsLoader', ['$q',
    function($q) {
      this.load = function(src) {
        return $q(function(resolve) {
          // Adding the script tag to the head as suggested before
          var head = document.getElementsByTagName('head')[0];
          var script = document.createElement('script');
          script.type = 'text/javascript';
          script.src = src;

          var callback = function() {
            resolve();
          };

          // Then bind the event to the callback function.
          // There are several events for cross browser compatibility.
          script.onreadystatechange = callback;
          script.onload = callback;

          // Fire the loading
          head.appendChild(script);
        });
      };
    }
]).service('IdleJsLoader', ['JsLoader', '$q',
    function(JsLoader, $q) {
      var loaded = false;
      this.load = function() {
        if (loaded) return $q.resolve();
        return JsLoader.load('/lib/Idle.js/build/idle.min.js', function() {
          loaded = true;
        });
      };
    }
]);
