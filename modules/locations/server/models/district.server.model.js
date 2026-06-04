'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
	Schema = mongoose.Schema;

/**
 * District Schema
 */
var DistrictSchema = new Schema({
  /**
   * If no city exists for district
   * @type {Object}
   */
  state: {
    type: Schema.ObjectId,
    ref: 'State'
  },
  city: {
    type: Schema.ObjectId,
    ref: 'City'
  },
  district: {
    type: String,
    required: 'district.name.required'
  },
  country: {
    type: String,
    default: 'CHN'
  }
});

/**
 * Find one district by name from a city
 */
DistrictSchema.statics.getOneDistrictOfCity = function(cityId, districtName) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.findOne({city: cityId}, function(err, district) {
      if (err) {
        return reject(err);
      }
      return resolve(district);
    });
  });
};
/**
 * Find one district by name from a state, assueme there is no city under the state
 */
DistrictSchema.statics.getOneDistrictOfState = function(stateId, districtName) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.findOne({state: stateId}, function(err, district) {
      if (err) {
        return reject(err);
      }
      return resolve(district);
    });
  });
};

DistrictSchema.statics.getDistricts = function(stateOrCityId) {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.find({city: stateOrCityId}).select('-city -state -__v').exec(function(err, districts) {
      if (err) {
        return reject(err);
      }
      if (districts.length) {
        return resolve(districts);
      }
      /**
       * If no districts found by cityId
       */
      _this.find({state: stateOrCityId}).exec(function(err, districts) {
        if (err) {
          return reject(err);
        }
        return resolve(districts);
      });

    });
  });
};

mongoose.model('District', DistrictSchema);

