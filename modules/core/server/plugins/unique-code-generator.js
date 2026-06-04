'use strict';

var crypto = require('crypto'),
  _ = require('lodash');

module.exports = function(schema, options) {
  // Merge default options and options
  options = _.extend({field: 'code'}, options);

  schema.pre('validate', function(next) {
    var _this = this;

    if (_this[options.field]) {
      return next();
    }

    return crypto.randomBytes(10, function(err, buffer) {
      _this[options.field] = buffer.toString('hex').substring(0, 10);
      next();
    });
  });
};
