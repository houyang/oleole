'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}


define('STATUS_ACTIVE', 'A');
define('STATUS_DEACTIVE', 'D');
define('STATUS_APPLIED', 'C');
define('OCMEMBER_STATUS', ['A', 'D', 'C']);

