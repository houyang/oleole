'use strict';

var path = require('path');

// for updating by a team mananger, head coach
module.exports.team = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'contactName',
  'phone',
  'email',
  'managers',
  'coaches'
]);

// for updating by a team mananger, head coach
module.exports.tournament = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'gameCount',
  'goalCount',
  'redCount',
  'yellowCount',
  'group',
  'symbol'
]);
