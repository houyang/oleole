'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
    defaultAssets = require('./config/assets/default'),
    fs = require('fs'),
    path = require('path'),
    async = require('async'),
    testAssets = require('./config/assets/test');

module.exports = function(grunt) {
  // Project Configuration
  grunt.initConfig({
    pkg: grunt.file.readJSON('package.json'),
    env: {
      test: {
        NODE_ENV: 'test'
      },
      dev: {
        NODE_ENV: 'development'
      },
      prod: {
        NODE_ENV: 'production'
      }
    },
    watch: {
      serverViews: {
        files: defaultAssets.server.views,
        options: {
          livereload: true
        }
      },
      serverJS: {
        files: defaultAssets.server.allJS,
        tasks: ['jshint'],
        options: {
          livereload: true
        }
      },
      clientViews: {
        files: defaultAssets.client.views,
        options: {
          livereload: true
        }
      },
      clientJS: {
        files: defaultAssets.client.js,
        tasks: ['jshint'],
        options: {
          livereload: true
        }
      },
      clientCSS: {
        files: defaultAssets.client.css,
        tasks: ['csslint'],
        options: {
          livereload: true
        }
      },
      clientSCSS: {
        files: defaultAssets.client.sass,
        tasks: ['sass', 'csslint'],
        options: {
          livereload: true
        }
      },
      clientLESS: {
        files: defaultAssets.client.less,
        tasks: ['less', 'csslint'],
        options: {
          livereload: true
        }
      }
    },
    nodemon: {
      dev: {
        script: 'server.js',
        options: {
          nodeArgs: ['--debug'],
          ext: 'js,html',
          watch: _.union(defaultAssets.server.views, defaultAssets.server.allJS, defaultAssets.server.config)
        }
      },
      admin: {
        script: 'admin-server.js',
        options: {
          nodeArgs: ['--debug'],
          ext: 'js,html',
          watch: _.union(defaultAssets.server.views, defaultAssets.server.allJS, defaultAssets.server.config)
        }
      }
    },
    concurrent: {
      default: ['nodemon:dev', 'watch'],
      admin: ['nodemon:admin', 'watch'],
      options: {
        logConcurrentOutput: true
      }
    },
    jshint: {
      all: {
        src: _.union(defaultAssets.server.allJS, defaultAssets.client.js/*, testAssets.tests.server, testAssets.tests.client*/),
        options: {
          jshintrc: true,
          node: true,
          mocha: true,
          jasmine: true
        }
      }
    },
    jscs: {
      src: _.union(defaultAssets.server.allJS, defaultAssets.client.js, testAssets.tests.server),
      options: {
        config: '.jscsrc',
        esnext: true, // If you use ES6 http://jscs.info/overview.html#esnext
        fix: true, // Autofix code style violations when possible.
        verbose: true // If you need output with rule names http://jscs.info/overview.html#verbose
      }
    },
    csslint: {
      options: {
        csslintrc: '.csslintrc'
      },
      all: {
        src: defaultAssets.client.css
      }
    },
    ngAnnotate: {
      production: {
        files: {
          'public/dist/application.js': defaultAssets.client.js
        }
      }
    },
    uglify: {
      production: {
        options: {
          mangle: false
        },
        files: {
          'public/dist/application.min.js': 'public/dist/application.js',
          'public/dist/socket.io.min.js': 'node_modules/socket.io/node_modules/socket.io-client/socket.io.js',
          'public/lib/isteven-angular-multiselect/angular-multi-select.min.js': 'public/lib/isteven-angular-multiselect/isteven-multi-select.js'
        }
      }
    },
    cssmin: {
      combine: {
        files: {
          'public/dist/application.min.css': defaultAssets.client.css
        }
      }
    },
    sass: {
      dist: {
        files: [{
          expand: true,
          src: defaultAssets.client.sass,
          ext: '.css',
          rename: function(base, src) {
            return src.replace('/scss/', '/css/');
          }
        }]
      }
    },
    less: {
      dist: {
        files: [{
          expand: true,
          src: defaultAssets.client.less,
          ext: '.css',
          rename: function(base, src) {
            return src.replace('/less/', '/css/');
          }
        }]
      }
    },
    'node-inspector': {
      custom: {
        options: {
          'web-port': 1337,
          'web-host': 'localhost',
          'debug-port': 5858,
          'save-live-edit': true,
          'no-preload': true,
          'stack-trace-limit': 50,
          hidden: []
        }
      }
    },
    mochaTest: {
      src: testAssets.tests.server,
      options: {
        nodeArgs: ['--force'],
        reporter: 'spec'
      }
    },
    modelTest: {
      src: testAssets.tests.model,
      options: {
        reporter: 'spec'
      }
    },
    karma: {
      unit: {
        configFile: 'karma.conf.js'
      }
    },
    /*
    Protractor: {
        options: {
            configFile: 'protractor.conf.js',
            keepAlive: true,
            noColor: false
        },
        e2e: {
            options: {
                args: {} // Target-specific arguments
            }
        }
    }*/
    protractor: {
      options: {
        keepAlive: true,
        configFile: 'protractor.conf.js',
        noColor: false,
        args: {
            //SeleniumServerJar: 'node_modules/protractor/selenium/selenium-server-standalone-2.43.1.jar',
            //chromeDriver: 'node_modules/protractor/selenium/chromedriver.exe'
        }
      },
      run: {}
    },
    copy: {
      bootstrap: {
        files: [
            {expand: true, cwd: 'app-user/bootstrap/css/', src: ['bootstrap-theme.min.css'], dest: 'public/lib/bootstrap/dist/css/', filter: 'isFile'},
            {expand: true, cwd: 'app-user/bootstrap/css/', src: ['bootstrap-theme.css'], dest: 'public/lib/bootstrap/dist/css/', filter: 'isFile'}
        ]
      },
      userApp: {
        files: [
            // User app files
              {expand: true, cwd: 'app-user/core/client/config/', src: ['*'], dest: 'modules/core/client/config/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/core/client/views/', src: ['*'], dest: 'modules/core/client/views/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/core/server/views/', src: ['*'], dest: 'modules/core/server/views/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/users/client/views/', src: ['myhome.client.view.html'], dest: 'modules/users/client/views/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/users/client/views/authentication/', src: ['*'], dest: 'modules/users/client/views/authentication/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/vteams/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/vteams/client/views/templates/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/sorgs/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/sorgs/client/views/templates/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/sorgposts/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/sorgposts/client/views/templates/', filter: 'isFile'},
              {expand: true, cwd: 'app-user/vservices/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/vservices/client/views/templates/', filter: 'isFile'}
        ]
      },
      adminApp: {
        files: [
              // Includes files within admin app
              {expand: true, cwd: 'app-admin/core/client/config/', src: ['*'], dest: 'modules/core/client/config/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/core/client/views/', src: ['*'], dest: 'modules/core/client/views/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/core/server/views/', src: ['*'], dest: 'modules/core/server/views/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/users/client/views/authentication/', src: ['*'], dest: 'modules/users/client/views/authentication/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/users/client/views/', src: ['myhome.client.view.html'], dest: 'modules/users/client/views/', filter: 'isFile'},

              {expand: true, cwd: 'app-admin/vteams/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/vteams/client/views/templates/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/sorgs/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/sorgs/client/views/templates/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/sorgposts/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/sorgposts/client/views/templates/', filter: 'isFile'},
              {expand: true, cwd: 'app-admin/vservices/client/views/templates/', src: ['footer-info.template.html'], dest: 'modules/vservices/client/views/templates/', filter: 'isFile'},

              // Includes files within admin-views and its sub-directories
              {expand: true, cwd: 'app-admin/admins/', src: ['**'], dest: 'modules/admins/'}
        ]
      }
    },
    symlink: {
      userApp: {

        // Enable overwrite to delete symlinks before recreating them
        options: {
          overwrite: true
        },

        files: [
              {src: 'app-user/users/client/views/myhome.client.view.html', dest: 'modules/users/client/views/myhome.client.view.html'},
              {src: 'app-user/users/client/views/authentication/signin.client.view.html', dest: 'modules/users/client/views/authentication/signin.client.view.html'},

              {src: 'app-user/core/client/config/seniors.client.config.js', dest: 'modules/core/client/config/seniors.client.config.js'},
              {src: 'app-user/core/client/config/volunteers.client.config.js', dest: 'modules/core/client/config/volunteers.client.config.js'},
              {src: 'app-user/core/client/config/sorgs.client.config.js', dest: 'modules/core/client/config/sorgs.client.config.js'},
              {src: 'app-user/core/client/config/vteams.client.config.js', dest: 'modules/core/client/config/vteams.client.config.js'},
              {src: 'app-user/core/client/config/sorgposts.client.config.js', dest: 'modules/core/client/config/sorgposts.client.config.js'},

              {src: 'app-user/core/client/views/header.client.view.html', dest: 'modules/core/client/views/header.client.view.html'},
              {src: 'app-user/core/client/views/home.client.view.html', dest: 'modules/core/client/views/home.client.view.html'},
              {src: 'app-user/core/client/views/footer.client.view.html', dest: 'modules/core/client/views/footer.client.view.html'},

              {src: 'app-user/core/server/views/layout.server.view.html', dest: 'modules/core/server/views/layout.server.view.html'},

              {src: 'app-user/sorgs/client/views/templates/footer-info.template.html', dest: 'modules/sorgs/client/views/templates/footer-info.template.html'},
              {src: 'app-user/sorgposts/client/views/templates/footer-info.template.html', dest: 'modules/sorgposts/client/views/templates/footer-info.template.html'},
              {src: 'app-user/vservices/client/views/templates/footer-info.template.html', dest: 'modules/vservices/client/views/templates/footer-info.template.html'},
              {src: 'app-user/vteams/client/views/templates/footer-info.template.html', dest: 'modules/vteams/client/views/templates/footer-info.template.html'}
        ]

      },
      adminApp: {

        // Enable overwrite to delete symlinks before recreating them
        options: {
          overwrite: true
        },

        files: [

          {src: 'app-admin/users/client/views/myhome.client.view.html', dest: 'modules/users/client/views/myhome.client.view.html'},
          {src: 'app-admin/users/client/views/authentication/signin.client.view.html', dest: 'modules/users/client/views/authentication/signin.client.view.html'},

          {src: 'app-admin/core/client/views/header.client.view.html', dest: 'modules/core/client/views/header.client.view.html'},
          {src: 'app-admin/core/client/views/home.client.view.html', dest: 'modules/core/client/views/home.client.view.html'},
          {src: 'app-admin/core/client/views/footer.client.view.html', dest: 'modules/core/client/views/footer.client.view.html'},

          {src: 'app-admin/core/server/views/layout.server.view.html', dest: 'modules/core/server/views/layout.server.view.html'},

          {src: 'app-admin/sorgs/client/views/templates/footer-info.template.html', dest: 'modules/sorgs/client/views/templates/footer-info.template.html'},
          {src: 'app-admin/sorgposts/client/views/templates/footer-info.template.html', dest: 'modules/sorgposts/client/views/templates/footer-info.template.html'},
          {src: 'app-admin/vservices/client/views/templates/footer-info.template.html', dest: 'modules/vservices/client/views/templates/footer-info.template.html'},
          {src: 'app-admin/vteams/client/views/templates/footer-info.template.html', dest: 'modules/vteams/client/views/templates/footer-info.template.html'},
          {expand: true,overwrite: true, cwd: 'app-admin/', src: 'admins', dest: 'modules/'}

         ]
      }

    },
    clean: {
      'no-write': true,
      force: true,
      src: [
              'modules/core/client/views/footer.client.view.html',
              'modules/core/client/views/header.client.view.html',
              'modules/core/client/views/home.client.view.html',
              'modules/core/server/views/layout.server.view.html',
              'modules/users/client/views/myhome.client.view.html',
              'modules/users/client/views/authentication/signin.client.view.html',
              'modules/edocs/client/config/admin-edocs.client.routes.js',
              'modules/users/server/routes/admin-auth.server.routes.js',
              'modules/core/client/config/seniors.client.config.js',
              'modules/core/client/config/volunteers.client.config.js',
              'modules/core/client/config/sorgs.client.config.js',
              'modules/core/client/config/vteams.client.config.js',
              'modules/core/client/config/sorgposts.client.config.js',
              'modules/vteams/client/views/templates/footer-info.template.html',
              'modules/sorgs/client/views/templates/footer-info.template.html',
              'modules/vservices/client/views/templates/footer-info.template.html',
              'modules/sorgposts/client/views/templates/footer-info.template.html',
              'modules/admins'
              ]
    },
    mongoimport: {
      options: {
        db: 'ole-test',
        host: 'localhost', //Optional
        port: 27017, //Optional
        username: '', //Optional
        password: '', //Optional
        stopOnError: false, //Optional
        collections: [
                    {
                      name: 'states',
                      type: 'json',
                      file: 'data/location-states-chn.json',
                      jsonArray: true, //Optional
                      upsert: true, //Optional
                      drop: false //Optional
                    },
                        {
                          name: 'states',
                          type: 'json',
                          file: 'data/location-states-usa.json',
                          jsonArray: true, //Optional
                          upsert: true, //Optional
                          drop: false //Optional
                        },
                        {
                          name: 'cities',
                          type: 'json',
                          file: 'data/location-cities-chn.json',
                          jsonArray: true, //Optional
                          upsert: true, //Optional
                          drop: false //Optional
                        },
                        {
                          name: 'cities',
                          type: 'json',
                          file: 'data/location-cities-usa.json',
                          jsonArray: true, //Optional
                          upsert: true, //Optional
                          drop: false //Optional
                        },
                        {
                          name: 'districts',
                          type: 'json',
                          file: 'data/location-districts-chn.json',
                          jsonArray: true, //Optional
                          upsert: true, //Optional
                          drop: false //Optional
                        }
                    ]
      }
    },
    shell: {
      jsonlint: {
        command: 'node scripts/jsonlint.js'
      }
    }
  });

  // Load NPM tasks
  require('load-grunt-tasks')(grunt);

  // Making grunt default to force in order not to break the project.
  grunt.option('force', true);

  // Connect to the MongoDB instance and load the models
  grunt.task.registerTask('mongoose', 'Task that connects to the MongoDB instance and loads the application models.', function() {
    // Get the callback
    var done = this.async();

    // Use mongoose configuration
    var mongoose = require('./config/lib/mongoose.js');
    done();

  });


  grunt.registerTask('copy-lang', 'A task that adds the missing message item from en.json to zh.json', function() {
    var done = this.async();
    console.log('Copying missing message item from en.json to zh.json');

    var enServer = require(path.resolve('./modules/core/server/languages/en.json'));
    var zhServer = require(path.resolve('./modules/core/server/languages/zh.json'));

    Object.keys(enServer).forEach(function(enKey) {
      var enMsg = enServer[enKey];
      Object.keys(zhServer).forEach(function(zhKey) {
        if(!zhServer[enKey]) {
          console.log(enKey + ': ' + enMsg);
          zhServer[enKey] = enMsg;
        }
      });
    });

    var enClient = require(path.resolve('./modules/core/client/languages/en.json'));
    var zhClient = require(path.resolve('./modules/core/client/languages/zh.json'));

    Object.keys(enClient).forEach(function(enKey) {
      var enMsg = enClient[enKey];
      Object.keys(zhClient).forEach(function(zhKey) {
        if(!zhClient[enKey]) {
          console.log(enKey + ': ' + enMsg);
          zhClient[enKey] = enMsg;
        }
      });
    });

    async.parallel([
      function(cb){
        fs.writeFile(path.resolve('./modules/core/server/languages/zh.json'), JSON.stringify(zhServer, null, 4), function (err) {
          if (err) return done(err);
          cb();
        });
      },
      function(cb){
        fs.writeFile(path.resolve('./modules/core/client/languages/zh.json'), JSON.stringify(zhClient, null, 4), function (err) {
          if (err) return done(err);
          cb();
        });
      }
    ], function(err) {
      if(err) return done(err);
      console.log('done copy missing messages');
      done();
    });

  });

  // Set up admin app.
  grunt.registerTask('adminDev', ['clean', 'symlink:adminApp']);
  grunt.registerTask('adminApp', ['clean', 'copy:adminApp']);

  // Set up user app.
  grunt.registerTask('userDev', ['clean', 'symlink:userApp']);
  grunt.registerTask('userApp', ['clean', 'copy:userApp']);

  // Lint CSS and JavaScript files.
  grunt.registerTask('lint', ['sass', 'less', 'jshint', 'jscs', 'csslint', 'shell:jsonlint']);

  // Lint project files and minify them into two production files.
  grunt.registerTask('build', ['env:dev', 'lint', 'ngAnnotate', 'uglify', 'cssmin']);

  grunt.registerTask('dbSetup', ['mongoimport']);

  // Lint project files and minify them into two production files.
  grunt.registerTask('release:userApp', ['userApp', 'build']);
  grunt.registerTask('build:userApp', ['userDev', 'build']);

  // Lint project files and minify them into two production files.
  grunt.registerTask('release:adminApp', ['adminApp', 'build']);
  grunt.registerTask('build:adminApp', ['adminDev', 'build']);

  //Set the test environment
  grunt.registerTask('testSetup', ['env:test','dbSetup']);

  // Run the project tests. Application does not run
  grunt.registerTask('test', ['env:test', 'mongoose', 'mochaTest', 'karma:unit']);

  grunt.registerTask('test:module', function(module, layer) {
    grunt.config.set('mochaTest.src', [
        'modules/' + (module ? module : '*') + '/tests/server/**/*' + (layer ? (layer + '*.js') : '.tests.js')]);
    console.log('Test files:' + grunt.config.get('mochaTest.src'));

    grunt.task.run('test:server');
  });

  grunt.registerTask('test:server', ['env:test','mongoose', 'mochaTest']);

  //Run the project e2e tests
  grunt.registerTask('test:e2e', ['env:test', 'protractor:run']);

  // Run the project in development mode
  grunt.registerTask('default', ['env:dev', 'copy:userApp', 'lint', 'concurrent:default']);

  //Run application in test mode
  grunt.registerTask('testmode', ['env:test', 'concurrent:default']);

  // Run the project in debug mode
  grunt.registerTask('debug', ['env:dev', 'lint', 'concurrent:debug']);

  // Run the project in production mode
  grunt.registerTask('prod', ['build', 'env:prod', 'concurrent:default']);
};
