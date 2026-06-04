'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/blacklist'))([
  'htSignups',
  'htCheckins',
  'gtSignups',
  'tournament',
  'division',
  'createdBy',
  'updatedBy',
  'status'
]);
