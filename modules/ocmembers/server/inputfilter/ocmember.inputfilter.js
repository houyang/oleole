'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'role',
  'user',
  'player',
  'status'
]);
