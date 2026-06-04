'use strict';

module.exports = {
  client: {
    lib: {
      css: [
          'public/lib/bootstrap/dist/css/bootstrap.css',
          'public/lib/bootstrap/dist/css/bootstrap-theme.css', 
          'public/lib/angular-loading-bar/src/loading-bar.css',
          'public/lib/isteven-angular-multiselect/isteven-multi-select.css',
          'public/lib/angular-ui-select/dist/select.min.css', 
          'public/lib/ng-tags-input/ng-tags-input.min.css'
      ],
      js: [
          'public/lib/angular/angular.js',
          'public/lib/angular-resource/angular-resource.js',
          'public/lib/angular-animate/angular-animate.js',
          'public/lib/angular-ui-router/release/angular-ui-router.js',
          'public/lib/angular-loading-bar/src/loading-bar.js',
          'public/lib/angular-ui-utils/ui-utils.js',
          'public/lib/angular-bootstrap/ui-bootstrap-tpls.js',
          'public/lib/angular-translate/angular-translate.js',
          'public/lib/angular-translate-loader-static-files/angular-translate-loader-static-files.js',
          //'public/lib/jquery/dist/jquery.js',  
          'public/lib/checklist-model/checklist-model.js',
          'public/lib/isteven-angular-multiselect/isteven-multi-select.js',
          'public/lib/angular-sanitize/angular-sanitize.js',
          'public/lib/angular-ui-select/dist/select.min.js',
          'public/lib/angular-local-storage/dist/angular-local-storage.js',
          'public/lib/moment/moment.js',
          'public/lib/moment/locale/zh-cn.js',
          'public/lib/angular-moment/angular-moment.js',
          'public/lib/sweetalert/lib/sweet-alert.js',
          'public/lib/angular-permission/dist/angular-permission.js',
          'public/lib/webcamjs/webcam.js',
          'public/lib/papaparse/papaparse.js',
          'public/lib/lodash/dist/lodash.js',
          'public/lib/bootstrap-ui-datetime-picker/dist/datetime-picker.min.js',
          'public/lib/angular-unsavedChanges/dist/unsavedChanges.min.js',
          'public/lib/ng-tags-input/ng-tags-input.min.js',
          'public/lib/ng-file-upload/ng-file-upload-all.min.js'
      ],
      tests: ['public/lib/angular-mocks/angular-mocks.js']
    },
    css: [
        'modules/*/client/css/*.css'
    ],
    less: [
      'modules/*/client/less/*.less'
    ],
    sass: [
        'modules/*/client/scss/*.scss'
    ],
    js: [
        'modules/core/client/app/config.js',
        'modules/core/client/app/init.js',
        'modules/*/client/*[!html5].js',
        'modules/*/client/**/*.js',
        '!modules/*/client/admin/**/*.js',
        '!modules/*/client/**/*.tests.js',
        '!modules/core/client/html5.js'
    ],
    views: ['modules/*/client/views/**/*.html']
  },
  server: {
    allJS: ['gruntfile.js', 'server.js', 'config/**/*.js', 'modules/*/server/**/*.js'],
    modules: 'modules/*/server/module.js',
    models: 'modules/*/server/models/**/*.js',
    adminRoutes: ['modules/*[!core]/server/admin-routes/**/*.js', 'modules/core/server/admin-routes/**/*.js'],
    routes: ['modules/*[!core]/server/routes/**/*.js', 'modules/core/server/routes/**/*.js'],
    config: 'modules/*/server/config/*.js',
    policies: 'modules/*/server/policies/*.js',
    views: 'modules/*/server/views/*.html',
    jobs: 'modules/*/server/jobs/*.js'
  }
};
