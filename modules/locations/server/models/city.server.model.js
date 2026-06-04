'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
    Schema = mongoose.Schema;

/**
 * City Schema
 */
var CitySchema = new Schema({
  state: {
    type: Schema.ObjectId,
    ref: 'State',
    required: 'city.state.required'
  },
  city: {
    type: String,
    required: 'city.name.requred'
  },
  country: {
    type: String,
    default: 'CHN'
  }
});

/**
 * Get one city by name
 */
CitySchema.statics.getOneCity = function(stateId, cityName) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.findOne({state: stateId, city: cityName}, function(err, city) {
      if (err) {
        return reject(err);
      }
      return resolve(city);
    });
  });
};

CitySchema.statics.getCities = function(stateId) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.find({state: stateId}).select('-state -__v').sort('city').exec(function(err, cities) {
      if (err) {
        return reject(err);
      }
      return resolve(cities);
    });
  });
};

mongoose.model('City', CitySchema);
