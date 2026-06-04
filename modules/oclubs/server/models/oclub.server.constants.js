'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}


define('STATUS_ACTIVE', 'A');
define('STATUS_DEACTIVE', 'D');
define('CLUB_STATUS', ['A', 'D']);


define('PROFILE_CREATED', 'C');
define('PROFILE_VERIFIED', 'V');
define('PROFILE_STATUS', ['C', 'V']);

define('CLUB_SELECT_FIELDS', 'name shortName statement website imagePath status profileStatus');
