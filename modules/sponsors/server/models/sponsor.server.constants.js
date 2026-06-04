'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}
//sponsor status:  
define('STATUS_ACTIVE', 'A');
define('STATUS_DEACTIVE', 'D');
define('SPONSOR_STATUS', [ 'A', 'D']);

define('SPONSOR_SELECT_FIELDS', 'name statement description imagePath url website email phone address contactName status');
