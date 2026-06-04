'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
  'title',
  'description',
  'genderCondition',
  'minDOB',
  'maxDOB', 
  'registrationFee',
  'clubCount',
  'teamCount',
  'playerCount',
  'yellowCount',
  'redCount',
  'goalCount',
  'gameCount',
  'teamPlayerMaxNum',
  'scheduleType',
  'groups',
  'maxTeamNum'
]);
