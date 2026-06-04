'use strict';

// Init the application configuration module for AngularJS application
var ApplicationConfiguration = (function() {
  // Init module configuration options
  var applicationModuleName = 'oleole';
  var applicationModuleVendorDependencies = ['ngResource', 'ngAnimate','angular-loading-bar', 'ui.router', 'ui.bootstrap', 'ui.utils','checklist-model','isteven-multi-select','pascalprecht.translate','ngSanitize','ui.select','LocalStorageModule', 'angularMoment' , 'unsavedChanges', 'ngTagsInput', 'ui.bootstrap.datetimepicker', 'ngFileUpload'];
  //'ui.bootstrap.datetimepicker',
  // Add a new vertical module
  var registerModule = function(moduleName, dependencies) {
    // Create angular module
    angular.module(moduleName, dependencies || []);

    // Add the module to the AngularJS configuration file
    angular.module(applicationModuleName).requires.push(moduleName);
  };

  return {
    applicationModuleName: applicationModuleName,
    applicationModuleVendorDependencies: applicationModuleVendorDependencies,
    registerModule: registerModule
  };
})();
