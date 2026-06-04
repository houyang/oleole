'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'statement',
  'description', 
  'qualification',
  'licenses',
  'profileStatus',
  'status'
]);
