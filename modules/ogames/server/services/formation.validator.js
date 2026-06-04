'use strict';

var validate = require('mongoose-validator');

module.exports = [
  validate({
    validator: function(val) {
      if (!val) return;

      //regex which checks if numbers contains numbers and hyphen '-' sign
      // else it is invalid
      return val.match(/^[0-9.\-]+$/);
    },
    message: 'game.formation.invalid_format'
  }),
  validate({
    validator: function(val) {
      if (!val) return;

      return val.split('-').length >= 3;
    },
    message: 'game.formation.groups'
  }),
  validate({
    validator: function(val) {
      if (!val) return;

      var lines = val.split('-');
      var total = lines.reduce(function(previousValue, currentValue) {
        return parseInt(previousValue) + parseInt(currentValue);
      });
      //total players should be 10 in formation excluding the goalkeeper
      return total === 10;
    },
    message: 'game.formation.total'
  })
];
