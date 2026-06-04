'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'name',
  'location',
  'statement',
  'description',
  'grassType',
  'width',
  'length',
  'mapUrl',
  'direction'
]);
