'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
    async = require('async'),
	Location = mongoose.model('Location'),
    State = mongoose.model('State'),
    City = mongoose.model('City'),
    District = mongoose.model('District'),
	_ = require('lodash');

/**
 * Create a Location
 */
exports.create = function(req, res) {
  var location = new Location(req.body);
  location.user = req.user;

  location.save(function(err) {
    if (err) {
      return res.status(400).sendMessage(err);
    }
    delete location.__v;
    res.jsonp(location);

  });
};

/**
 * Add a new location row by matching the predefined state/city/district
 */
exports.createLocationFromObject = function(location, callback) {
  var address = new Location({country: location.country ? location.country : 'CHN'});
  async.waterfall([
        function validateState(cb) {

          if (!location.state) {
            return cb(null);
          }

          State.findOne({country: address.country, state: {$regex: '^' + location.state}}, function(err, state) {
            if (err)
                return cb(err);

            if (!state || !state._id) {
              console.log('Ignore the invalid state ' + location.state);
            } else {
              address.state = {_id: state._id, state: state.state};
            }
            return cb(null);

          });
        },
        function validateCity(cb) {

          if (!address.state || !address.state._id || !location.city)
              return cb(null);

          City.findOne({state: address.state._id, city: {$regex: '^' + location.city}}, function(err, city) {
            if (err)
                return cb(err);

            if (!city || !city._id) {
              console.log('Ignore the invalid city ' + location.city);
            } else {
              address.city = {_id: city._id, city: city.city};

            }
            return cb(null);

          });
        },
        function validateDistrict(cb) {

          if (!address.city || !address.city._id || !location.district)
              return cb(null);

          District.findOne({city: address.city._id, district: {$regex: '^' + location.district}}, function(err, district) {
            if (err)
                return cb(err);

            if (!district || !district._id) {
              console.log('Ignore the invalid district ' + location.district);
              delete address.district;
            } else {
              address.district = {_id: district._id, district: district.district};
            }
            return cb(null);

          });
        }
    ], function(err) {
      if (err)
          return callback(err, address);
      address.save(function(err) {
        if (err)
            return callback(err, address);
        return callback(null, address);
      });
    });
};

/**
 * Add a new location row by matching the predefined state/city/district
 */
exports.createLocation = function(countryName, stateName, cityName, districtName, callback) {
  countryName = countryName ? countryName : 'CHN';
  var address = new Location({country: countryName});

  return this.createLocationFromObject({country: countryName, state: stateName, city: cityName, district: districtName}, callback);
};

/**
 * Show the current Location
 */
exports.read = function(req, res) {
  res.jsonp(req.location);
};

/**
        Return res.status(400).send({message: 'invalid_req_data'});
 * Update a Location
 */
exports.update = function(req, res) {
  var location = req.location ;
  if (!location) {
    return res.status(400).send({message: 'invalid_req_data'});
  }

  location = _.extend(location , req.body);

  location.save(function(err) {
    if (err) {
      return res.status(400).sendMessage(err);
    }
    delete location.__v;
    res.jsonp(location);
  });
};

/**
 * Delete an Location
 */
exports.delete = function(req, res) {
  var location = req.location ;

  location.remove(function(err) {
    if (err) {
      return res.status(400).sendMessage(err);
    }
    delete location.__v;
    res.status(204).jsonp('');
  });
};

/**
 * List of Locations
 */
exports.list = function(req, res) {
  Location.find().limit(100).sort('-createdDate').populate('user', 'displayName').exec(function(err, locations) {
    if (err) {
      return res.status(400).sendMessage(err);
    }
    res.jsonp(locations);
  });
};

/**
 * Location middleware
 */
exports.locationByID = function(req, res, next, id) {

  if (!id) return next(new Error('Failed to load Location '));
  Location.findById(id).populate('user', 'displayName').exec(function(err, location) {
    if (err) return next(err);
    if (!location) return res.sendMessage('not_found' + id);
    req.location = location ;
    next();
  });
};

exports.statesList = function(req, res) {
  if (!req.params || !req.params.countryId) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  State.getStates(req.params.countryId).then(function(states) {
    res.jsonp(states);
  }).catch(function(err) {
    return res.status(400).send(err);
  });
};

exports.citiesList = function(req, res) {
  if (!req.params || !req.params.stateId) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  City.getCities(req.params.stateId).then(function(cities) {
    res.jsonp(cities);
  }).catch(function(err) {
    return res.status(400).send(err);
  });
};

exports.districtsList = function(req, res) {
  if (!req.params || !req.params.stateOrCityId) {
    return res.status(400).send({message: 'invalid_req_data'});
  }
  District.getDistricts(req.params.stateOrCityId).then(function(districts) {
    res.jsonp(districts);
  }).catch(function(err) {
    return res.status(400).send(err);
  });
};
