'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
 'name',
  'shortName',
  'statement',
  'description',
  'imagePath',
  'url',
  'status',
  'owners',
  'website',
  'email',
  'phone',
  'address',
  'contactName',
  'scopeType'
]);
