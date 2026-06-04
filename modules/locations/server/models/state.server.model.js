'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
	Schema = mongoose.Schema;

/**
 * State Schema
 */
var StateSchema = new Schema({
  country: {
    type: String,
    default: 'CHN'
  },
  state: {
    type: String,
    required: 'state.name.required'
  }
});

/**
 * Get one state by name
 */
StateSchema.statics.getOneState = function(countryName, stateName) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.findOne({country: countryName, state: stateName}).exec(function(err, state) {
      if (err) {
        return reject(err);
      }
      return resolve(state);
    });
  });
};

StateSchema.statics.getStates = function(country) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.find({country: country}).select('-country -__V').sort('state').exec(function(err, states) {
      if (err) {
        return reject(err);
      }
      return resolve(states);
    });
  });
};

mongoose.model('State', StateSchema);

