'use strict';
var mongoose = require('mongoose'),
    Oplayer = mongoose.model('Oplayer'),
    Oteam = mongoose.model('Oteam'),
    Oclub = mongoose.model('Oclub'),
    Ogame = mongoose.model('Ogame'),
    Otournament = mongoose.model('Otournament'),
    Ocoach = mongoose.model('Ocoach'),
    Oreferee = mongoose.model('Oreferee'),
    async = require('async');

function sumFieldFromCollection(Model, field, callback) {
  Model.find({}).select(field).exec(function(err, results) {
    if (err) {
      return callback(err,null);
    }
    var sum = 0;
    results.forEach(function(result) {
      if (result[field] && typeof (result[field]) === 'number') {
        sum += result[field];
      }
    });
    return callback(null, sum);
  });
}

var runParallelSum = function(collections, field, res) {
  var array = [];
  collections.forEach(function(collection) {
    array.push(function(callback) {
      sumFieldFromCollection(collection,field, callback);
    });
  });
  async.parallel(array, function(err, results) {
    if (err) {
      return res.status(400).json(err);
    }
    var total = 0;
    results.forEach(function(result) {
      total += result;
    });
    var obj = {};
    obj[field] = total;
    return res.json(obj);
  });
};

/**
 * Aggregate game
 */

exports.donation = function(req, res) {
  var field = 'donation';
  runParallelSum([Oplayer, Ogame, Oteam, Oclub, Otournament, Ocoach, Oreferee],field,res);
};

/**
 * Aggregate Aids
 */

exports.aids = function(req, res) {
  var field = 'aids';
  runParallelSum([Oplayer, Ogame, Oteam, Oclub, Otournament, Ocoach, Oreferee],field,res);
};

exports.serviceHours = function(req, res) {
  var field = 'trackedHours';
  runParallelSum([Oplayer, Ogame, Oteam, Oclub, Otournament, Ocoach, Oreferee],field,res);
};

exports.serviceTimes = function(req, res) {
  var field = 'serviceCount';
  runParallelSum([Oteam],field,res);
};

