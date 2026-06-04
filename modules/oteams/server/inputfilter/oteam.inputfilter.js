'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'name',
  'shortName',
  'statement',
  'description',
  'level',
  'phone',
  'email',
  'code',
  'socialAccounts',
  'favoritePlayer',
  'website',
  'address',
  'captains',
  'contactName',
  'headCoach',
  'coaches',
  'managers',
  'signupCode',
  'homeField',
  'sponsors',
  'createdDate',
  'homeUniform',
  'guestUniform',
  'coverImageLinks',
  'club'
]);
