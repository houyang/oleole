'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'statement',
  'description',
  'playerLevel',
  'preferPosition',
  'experiences',
  'favoritePlayer',
  'profileScope',
  'favoriteTeam'
]);
