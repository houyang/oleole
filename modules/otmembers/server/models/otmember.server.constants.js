'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}


define('STATUS_ACTIVE', 'A');
// deactive status implies that player has left the team
define('STATUS_DEACTIVE', 'D');
define('STATUS_APPLIED', 'C');
define('OTMEMBER_STATUS', ['A', 'D', 'C']);
