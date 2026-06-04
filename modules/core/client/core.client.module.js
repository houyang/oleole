'use strict';

// Use Application configuration module to register a new module
ApplicationConfiguration.registerModule('core');

angular.module('core').config(['$translateProvider', function($translateProvider) {

  $translateProvider.useStaticFilesLoader({
    prefix: '/modules/core/languages/',
    suffix: '.json'
  });
  $translateProvider.translations('en');
  $translateProvider.translations('zh');
  
  //$translateProvider.useLocalStorage();
  $translateProvider.determinePreferredLanguage();

}]).config(['$provide', function($provide) {
  $provide.decorator('paginationDirective', function($delegate) {
    var directive = $delegate[0];

    directive.templateUrl = 'modules/core/views/templates/pagination.html';

    return $delegate;
  });
}]).config(['unsavedWarningsConfigProvider', function(unsavedWarningsConfigProvider) {
  unsavedWarningsConfigProvider.useTranslateService = true;
  unsavedWarningsConfigProvider.routeEvent = '$stateChangeStart';
  unsavedWarningsConfigProvider.navigateMessage = 'unsavedChanges.navigateMessage';
  unsavedWarningsConfigProvider.reloadMessage = 'unsavedChanges.reloadMessage';
}]).run(function(Authentication, $rootScope, paginationConfig, $translate) {

  $rootScope.previousState = '';
  $rootScope.currentState = '';
  $rootScope.$on('$stateChangeSuccess', function(ev, to, toParams, from, fromParams) {
    $rootScope.zyzfwPreviousState = from.name;
    $rootScope.zyzfwCurrentState = to.name; 
  });

  //Pagination translation text
  paginationConfig.firstText = 'pg_first_text';
  paginationConfig.previousText = 'pg_previous_text';
  paginationConfig.nextText = 'pg_next_text';
  paginationConfig.lastText = 'pg_last_text';

  //Set max-size for pagination
  paginationConfig.maxSize = 10;
  paginationConfig.boundaryLinks = true;

  var multiSelectTranslations = function() {
    $rootScope.multiSelectTranslation = {
      selectAll: $translate.instant('multiselect.selectAll'),
      selectNone: $translate.instant('multiselect.selectNone'),
      reset: $translate.instant('multiselect.reset'),
      search: $translate.instant('multiselect.search'),
      nothingSelected: $translate.instant('multiselect.nothingSelected')
    };
  };

  //if ($translate.use()) {
  //  MultiSelectTranslations();
  //}

  $rootScope.$on('change-lang', function(event, args) {
    //    MultiSelectTranslations();
  });
});
