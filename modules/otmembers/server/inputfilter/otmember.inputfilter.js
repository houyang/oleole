'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'position1',
  'position2',
  'jerseyNumber'
]);
