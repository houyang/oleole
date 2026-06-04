'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}


define('STATUS_ACTIVE', 'A');
define('STATUS_RETIRED', 'D');
define('COACH_STATUS', ['A', 'D']);


define('ROLE_HEADER', 'H');
define('ROLE_COACH', 'C');
define('ROLE_ASSISTANT', 'A');
define('COACH_ROLES', ['H', 'C', 'A']);


define('PROFILE_CREATED', 'C');
define('PROFILE_VERIFIED', 'V');
define('PROFILE_STATUS', ['C', 'V']);
define('COACH_SELECT_FIELDS', 'user');
