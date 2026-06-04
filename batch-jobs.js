'use strict';

/**
 * Module dependencies.
 */
var config = require('./config/config'),
    db = require('./config/lib/mongoose'),
    path = require('path'),
    program = require('commander'),
    domain = require('domain'),
    Promise = require('promise'),
    logger = require('./config/lib/bunyan-logger');

program
    .option('-j, --job [job]', 'Only execute job [job]')
    .option('-r, --repeat [repeat]', 'No. of times jobs should be executed', parseInt)
    .parse(process.argv);
var executeJob = function(job) {
    return function() {
        var d = domain.create();
        d.run(function() {
            var result = job.execute();
            if (result instanceof Promise) {
                result.catch(function(err) {throw err;});
            }
        });
        d.on('error', function(e) {
            if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
                throw e;
            }
            logger.error(e);
        });
    };
};

/**
 * Runs the job and schedules the job
 * @param callback
 * @param delay
 */
var setIntervalX = function (callback, delay) {
    var x = 1;

    var intervalID = setInterval(function () {
        callback();
        if (++x === program.repeat) {
            clearInterval(intervalID);
        }
    }, delay);

};

config.files.server.jobs.forEach(function(jobPath){ 
    var job = require(path.resolve(jobPath));

    if (program.job && program.job !== job.name) return;

    // first run the job
    executeJob(job)();

    if (program.repeat && program.repeat === 1) {
        return;
    }

    // then schedule the job
    setIntervalX(executeJob(job), job.interval ? job.interval : 86400000);
});
