'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'name',
  'shortName',
  'statement',
  'description',
  'contactName',
  'phone',
  'code',
  'email',
  'socialAccounts',
  'website', 
  'address'
]);
