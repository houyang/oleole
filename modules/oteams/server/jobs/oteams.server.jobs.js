'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    async = require('async'),
    Otournament = mongoose.model('Otournament'),
    Ogame = mongoose.model('Ogame'),
    Oteam = mongoose.model('Oteam'),
    Otmember = mongoose.model('Otmember'),
    otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate'));

/**
 * Update statistics tournament/division
 * @param otournament/odivision
 */
exports.updateMemberCount = function(document) {
  documentUpdate.updateStatistics(Oteam, {_id: document.team}, {memberCount:1});
};


/**
 * Batch job name. Execute only this job with command: node batch-job -j recommendations
 * @type {string}
 */
exports.name = 'oteams';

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
          Oteam.update({}, update, updateOptions, cbFunction(cb));
        }
    ], function(err, results) {
      Otmember.find()
          .where('status')
          .equals(otmemberCons.STATUS_ACTIVE).then(function(otmembers) {
              otmembers.forEach(function(otmember) {
                exports.updateMemberCount(otmember);
              });
            });

    });

};

/**
 * Time Interval in milliseconds
 * @type {number}
 */
exports.interval = 84600000;


