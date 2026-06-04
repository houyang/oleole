'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
    chalk = require('chalk'),
    glob = require('glob'),
    path = require('path');

/**
 * Get files by glob patterns
 */
var getGlobbedPaths = function(globPatterns, excludes) {
  // URL paths regex
  var urlRegex = new RegExp('^(?:[a-z]+:)?\/\/', 'i');

  // The output array
  var output = [];

  // If glob pattern is array so we use each pattern in a recursive way, otherwise we use glob
  if (_.isArray(globPatterns)) {
    globPatterns.forEach(function(globPattern) {
      output = _.union(output, getGlobbedPaths(globPattern, excludes));
    });
  } else if (_.isString(globPatterns)) {
    if (urlRegex.test(globPatterns)) {
      output.push(globPatterns);
    } else {
      var files = glob.sync(globPatterns);
      if (excludes) {
        files = files.map(function(file) {
          if (_.isArray(excludes)) {
            for (var i in excludes) {
              file = file.replace(excludes[i], '');
            }
          } else {
            file = file.replace(excludes, '');
          }
          return file;
        });
      }
      output = _.union(output, files);
    }
  }

  return output;
};

/**
 * Validate NODE_ENV existance
 */
var validateEnvironmentVariable = function() {
  var environmentFiles = glob.sync('./config/env/' + process.env.NODE_ENV + '.js');
  if (!environmentFiles.length) {
    if (process.env.NODE_ENV) {
      console.error(chalk.red('No configuration file found for "' + process.env.NODE_ENV + '" environment using development instead'));
    } else {
      console.error(chalk.red('NODE_ENV is not defined! Using default development environment'));
    }
    process.env.NODE_ENV = 'development';
  } else {
    console.log(chalk.bold('Application loaded using the "' + process.env.NODE_ENV + '" environment configuration'));
  }
  // Reset console color
  console.log(chalk.white(''));
};

/**
 * Initialize global configuration files
 */
var initGlobalConfigFolders = function(config, assets) {
  // Appending files
  config.folders = {
    server: {},
    client: {}
  };

  // Setting globbed client paths

  /**Fixing the module not listing error*/
  //Config.folders.client = getGlobbedPaths(path.join(process.cwd(), 'modules/*/client/'), process.cwd());
  /**
  see here
      https://groups.google.com/forum/#!msg/meanjs/qOPHzMtWrPY/da9puKbyI5UJ
  */
  config.folders.client = getGlobbedPaths(path.join(process.cwd(), 'modules/*/client/'), process.cwd().replace(new RegExp(/\\/g),'/'));
};

/**
 * Initialize global configuration files
 */
var initGlobalConfigFiles = function(config, assets) {
  // Appending files
  config.files = {
    server: {},
    client: {}
  };

  // Setting Globbed modules files
  config.files.server.modules = getGlobbedPaths(assets.server.modules);

  // Setting Globbed model files
  config.files.server.models = getGlobbedPaths(assets.server.models);

  // Setting Globbed route files
  config.files.server.routes = getGlobbedPaths(assets.server.routes);

  // Setting Globbed route files
  config.files.server.adminRoutes = getGlobbedPaths(assets.server.adminRoutes);

  // Setting Globbed config files
  config.files.server.configs = getGlobbedPaths(assets.server.config);

  // Setting Globbed policies files
  config.files.server.policies = getGlobbedPaths(assets.server.policies);

  // Setting Globbed jobs files
  config.files.server.jobs = getGlobbedPaths(assets.server.jobs);

  // Setting Globbed js files
  config.files.client.js = getGlobbedPaths(assets.client.lib.js, 'public/').concat(getGlobbedPaths(assets.client.js, ['client/', 'public/']));

  // Setting Globbed css files
  config.files.client.css = getGlobbedPaths(assets.client.lib.css, 'public/').concat(getGlobbedPaths(assets.client.css, ['client/', 'public/']));

  // Setting Globbed test files
  config.files.client.tests = getGlobbedPaths(assets.client.tests);
};

/**
 * Load the reserve names
 */ 
var loadReservedNames = function(config) {
  var fs = require('fs');

  fs.readFile('production/reservelist.txt', 'utf8', function(err, data) {
    if (err) throw err;
    config.reservelist = data.split('\n');
  });
};
/**
 * Load the black list
 */
var loadBlacklist = function(config) {
  var fs = require('fs');

  fs.readFile('production/blacklist.txt', 'utf8', function(err, data) {
    if (err) throw err;
    config.blacklist = data.split('\n');
  });
};

/**
 * Initialize global configuration
 */
var initGlobalConfig = function() {
  // Validate NDOE_ENV existance
  validateEnvironmentVariable();

  // Get the default assets
  var defaultAssets = require(path.join(process.cwd(), 'config/assets/default'));

  // Get the current assets
  var environmentAssets = require(path.join(process.cwd(), 'config/assets/', process.env.NODE_ENV)) || {};

  // Merge assets
  var assets = _.merge(defaultAssets, environmentAssets);

  // Get the default config
  var defaultConfig = require(path.join(process.cwd(), 'config/env/default'));

  // Get the current config
  var environmentConfig = require(path.join(process.cwd(), 'config/env/', process.env.NODE_ENV)) || {};

  // Merge config files
  var config = _.merge(defaultConfig, environmentConfig);

  var fs = require('fs');
  if (process.env.NODE_ENV === 'production' && fs.existsSync('config/env/local-production.js')) {
    // Merge local config files
    console.log('local-production.js is applied');
    config = _.merge(config, require(path.join(process.cwd(), 'config/env/local-production')));
  } else if (process.env.NODE_ENV === 'test' && fs.existsSync('config/env/local-test.js')) {
    // Merge local config files
    console.log('local-test.js is applied');
    config = _.merge(config, require(path.join(process.cwd(), 'config/env/local-test')));
  } else if (fs.existsSync('config/env/local.js')) {
    // Merge local config files
    console.log('local.js is applied');
    config = _.merge(config, require(path.join(process.cwd(), 'config/env/local')));
  }

  // Initialize global globbed files
  initGlobalConfigFiles(config, assets);

  // Initialize global globbed folders
  initGlobalConfigFolders(config, assets);

  // Expose configuration utilities
  config.utils = {
    getGlobbedPaths: getGlobbedPaths
  };

  //Load resever name list
  loadReservedNames(config);

  //Load blacklist
  loadBlacklist(config);

  return config;
};

/**
 * Set configuration object
 */
module.exports = initGlobalConfig();
