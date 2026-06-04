'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
    Schema = mongoose.Schema,
    timestamps = require('mongoose-timestamp');

/**
 * Location Schema
 */
var LocationSchema = new Schema({
  country: {
    type: String,
    default: 'CHN'
  },
  state: {
    _id: {
      type: Schema.ObjectId
    },
    state: String
  },
  city: {
    _id: {
      type: Schema.ObjectId
    },
    city: String
  },
  district: {
    _id: {
      type: Schema.ObjectId
    },
    district: String
  },
  streetAddress: {
    type: String
  },
  streetAddress2: {
    type: String
  },
  zipcode: {
    type: String
  },
  category: {
    type: String,
    default: 'address',
    enum: ['country', 'state', 'county', 'city', 'district', 'street', 'address']
  },
  user: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  // Denotes whether it belongs to a user or oteam or otournament
  // useful for searching address
  owner: {
    type: String,
    enum: ['user', 'oteam', 'otournament', 'ofield', 'sponsor']
  }
});

LocationSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

/**
 * Create a new location
 * this method does not check if the state/city/district in state/city/district collecton or not
 *
 */
LocationSchema.statics.newLocation = function(countryName, stateName, cityName, districtName) {

  var address = new this({country: countryName ? countryName : 'CHN'});
  if (!stateName)
      return address;

  address.state = {state: stateName};
  if (!cityName)
      return address;
  address.city = {city: cityName};

  if (!districtName)
      return address;
  address.district = {district: districtName};
  return address;

};

/**
 * Search locations
 * @param query
 */
LocationSchema.statics.search = function(query) {
  var q = {country: query.country,
      'state.state': query.state,
      'city.city': query.city,
      'district.district': query.district
  };

  return this.find(q)
      .select('_id')
     .then(function(locations) {
       return locations;
     }).then(function(locations) {
       return locations.map(function(location) {
         return location._id;
       });
     }).catch(console.log.bind(console));

};

/**
 * Hook a pre save method to
 */
LocationSchema.pre('save', function(next) {
  this.increment();
  next();
});

mongoose.model('Location', LocationSchema);

