'use strict';

var mongoose = require('mongoose'),
    _ = require('lodash'),
    Location = mongoose.model('Location');

module.exports = function(schema, options) {
  // Merge default options and options
  options = _.extend({field: 'address'}, options);

  schema.pre('save', function(next) {
    var _this = this;

    if (_this.address) {
      return next();
    }

    //Set default location
    var location = new Location({country: 'CHN'});

    //Save address
    location.save(function(err) {
      if (err) return next(err);
      _this[options.field] = location;
      next();
    });
  });
};
