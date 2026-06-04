'use strict';

var path = require('path'),
    util = require('util'),
    mongoose = require('mongoose'),
    config = require(path.resolve('./config/config')),
    Statistics = mongoose.model('Statistics'),
    Promise = require('promise'),
    Oteam = mongoose.model('Oteam'),
    Ogame = mongoose.model('Ogame'),
    Otournament = mongoose.model('Otournament'),
    Oplayer = mongoose.model('Oplayer'),
    Ocoach = mongoose.model('Ocoach'),
    Oreferee = mongoose.model('Oreferee'),
    Oclub = mongoose.model('Oclub'),
    async = require('async');

exports.name = 'statistics';

exports.execute = function(callback) {
  var statistics = new Statistics();
  statistics.createdDate = new Date();
  statistics.createdDate = new Date(statistics.createdDate.getFullYear(), statistics.createdDate.getMonth(), statistics.createdDate.getDate());

  async.parallel([
      /**
       * Remove existing document
       * @param callback
       */
       function(callback) {
          Statistics.remove({createdDate: {$lt: statistics.createdDate}}, function(err) {
            if (err) {
              return callback(err);
            }
            return callback();
          });
        },
        /**
         * Count Ogame, Oteam, Otournament, Ocoach etc
         * @param callback
         */
        function(callback) {
          var countModels = {gameCount: Ogame, teamCount: Oteam, tournamentCount: Otournament, clubCount:Oclub,
            playerCount: Oplayer, refereeCount:Oreferee, coachCount:Ocoach };
 
          async.forEachOf(countModels, function(model, key, cb) {
            console.log(model.modelName);
            console.log(key);
            model.count(function(err, count) {
              
              console.log(model.modelName + ' count= '+ count);
              if (err) {
                return cb(err);
              }
              statistics[key] = count;
              return cb();
            });
          }, function(err) {
            if (err) {
              return callback(err);
            }
            return callback();
          });
        },
        /**
         * Calculate game data
         * @param callback
         */
        function(callback) {

          Ogame.find({}).then(function(ogames) {

            var goalCount = 0;
            var redCount = 0;
            var yellowCount = 0;

            ogames.forEach(function(ogame) {

              goalCount += ogame.goalRecords.length;
              redCount += ogame.redRecords.length;
              yellowCount += ogame.yellowRecords.length;

            });

            statistics.goalCount = goalCount;
            statistics.redCount = redCount;
            statistics.yellowCount = yellowCount;

            return callback();

          }).catch(callback);

        }
  
    ], function(err) {
      if (err) {
        console.log(err);
      }
      statistics.save(function(err) {

        if (err) {
          console.log(err);
        }
        console.log('statistics saved');
      });
    });

};

/**
 * Time Interval in milliseconds
 */
exports.interval = config.siteJobIntervalSeconds * 1000;
