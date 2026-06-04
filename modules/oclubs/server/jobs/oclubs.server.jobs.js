'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    async = require('async'),
    Oclub = mongoose.model('Oclub'),
    Ocmember = mongoose.model('Ocmember'),
    ocmemberCons = require(path.resolve('./modules/ocmembers/server/models/ocmember.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate'));

/**
 * Update statistics tournament/division
 * @param otournament/odivision
 */
exports.updateMemberCount = function(document) {
  documentUpdate.updateStatistics(Oclub, {_id: document.club}, {memberCount:1});
};


/**
 * Batch job name. Execute only this job with command: node batch-job -j recommendations
 * @type {string}
 */
exports.name = 'oclubs';

/**
 * Executes the recommendations sub jobs
 * @param callback
 */
exports.execute = function(callback) {
  if(!callback || typeof callback !== 'function') {
    callback = function(err) {
      console.log(err);
    };
  }

  var update = { $set:{
    memberCount: 0
  }};


  var updateOptions = {new: true, multi: true};
    
  var cbFunction = function(cb) {
      return function(err, document) {
        if(err) console.log(err);
        cb(); 
      };  
    };
    
  async.parallel([
        function(cb) {
          Oclub.update({}, update, updateOptions, cbFunction(cb));
        }
    ], function(err, results) {
      Ocmember.find()
          .where('status')
          .equals(ocmemberCons.STATUS_ACTIVE)
            .populate('tournament division').then(function(ocmembers) {
              ocmembers.forEach(function(ocmember) {
                exports.updateMemberCount(ocmember);
              });
            });

    });

};

/**
 * Time Interval in milliseconds
 * @type {number}
 */
exports.interval = 84600000;


