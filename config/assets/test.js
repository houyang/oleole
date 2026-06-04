'use strict';

module.exports = {
  tests: {
    client: ['modules/*/tests/client/**/*.tests.js'],
    server: ['modules/*/tests/server/**/*.js'],
    model: ['modules/*/tests/server/**/*.model.tests.js'],
    routes: ['modules/*/tests/server/**/*.routes.tests.js'],
    e2e: ['modules/*/tests/e2e/**/*.js']
  }
};
