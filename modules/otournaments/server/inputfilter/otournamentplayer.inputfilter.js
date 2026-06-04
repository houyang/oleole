'use strict';

var path = require('path');

module.exports = require(path.resolve('./modules/core/server/inputfilter/whitelist'))([
    
  'role',
    
  'gameCount' ,
  'goalCount',
  'redCount',
  'yellowCount',
  'firstName',
  'lastName',
  'displayName',
  'email',
  'phone',
  'birthday',
  'gender',
  'idType',
  'idLast',
  'imagePath',
  'jerseyNumber',
  'playerNumber',
  'memo',
  'isGuest',
  'affirmations',
  'liabilityAcceptance',
  'aggreementAcceptance',
  'insuranceAcceptance'
]);
