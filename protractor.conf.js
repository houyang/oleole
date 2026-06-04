'use strict';

var config = require('./config/env/test');

exports.config = {
    specs: ['modules/*/tests/e2e/*.e2e.tests.js'],
    capabilities: {
        'browserName': 'chrome'
    },
    /*multiCapabilities: [
     {
     'browserName': 'phantomjs',
     'phantomjs.binary.path':'./node_modules/phantomjs/bin/phantomjs',
     'phantomjs.cli.args':['--logfile=PATH', '--loglevel=DEBUG']
     },
     {
     'browserName': 'chrome',
     }
     ],*/

    baseUrl: 'http://localhost:'+config.port,

    //default is jasmine

    //framework: 'jasmine',
    directConnect: true,
    suites: {
        homepage: ['modules/core/tests/e2e/*.e2e.tests.js'],
        user: ['modules/users/tests/e2e/*.e2e.tests.js'],
        edocs: ['modules/edocs/tests/e2e/*.e2e.tests.js'],
        sorgposts: ['modules/sorgposts/tests/e2e/*.e2e.tests.js'],
        sorgs: ['modules/sorgs/tests/e2e/*.e2e.tests.js'],
        vteams: ['modules/vteams/tests/e2e/*.e2e.tests.js'],
        vservices: ['modules/vservices/tests/e2e/*.e2e.tests.js']
    },
    getPageTimeout:50000,
    allScriptsTimeout:50000,
    jasmineNodeOpts: {
        defaultTimeoutInterval: 50000
    }/*,
    onPrepare: function() {
        // Override the timeout for webdriver.
        browser.driver.get('http://localhost:'+config.port);
    }*/
}