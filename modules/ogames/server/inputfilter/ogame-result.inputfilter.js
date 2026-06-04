'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'homeTeamScore',
  'guestTeamScore',
  'homeTeamPoint',
  'guestTeamPoint',
  'goalRecords',
  'redRecords',
  'yellowRecords',
  'actualMinutes'
]);
