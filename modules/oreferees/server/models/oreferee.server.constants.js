'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}


define('STATUS_ACTIVE', 'A');
define('STATUS_RETIRED', 'D');
define('REFEREE_STATUS', ['A', 'D']);


define('PROFILE_CREATED', 'C');
define('PROFILE_VERIFIED', 'V');
define('PROFILE_STATUS', ['C', 'V']);

define('REFEREE_SELECT_FIELDS', 'user licenses statement reviewCount tournamentCount gameCount redCount yellowCount');