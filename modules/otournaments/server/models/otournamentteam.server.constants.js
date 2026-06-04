'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}

define('TEAM_STATUS_ACTIVE', 'A');
define('TEAM_STATUS_APPLIED', 'C'); 
define('TEAM_STATUS_DEACTIVED', 'D');
define('TEAM_STATUS', ['A', 'C', 'D']);


define('PLAYER_STATUS_ACTIVE', 'A');
define('PLAYER_STATUS_APPLIED', 'C'); 
define('PLAYER_STATUS_SIGNED', 'S');
define('PLAYER_STATUS_DEACTIVED', 'D');
define('PLAYER_STATUS', ['A', 'C', 'S', 'D']);


define('ID_TYPE_DRIVER_LICENSE', 'DL');
define('ID_TYPE_PASSPORT', 'PP');
define('ID_TYPE_STUDENT', 'SI');
define('ID_TYPE_CITIZEN', 'CI');
define('ID_TYPE_OTHERS', 'OI');
define('ID_TYPEs', ['DL', 'PP', 'SI', 'CI', 'OI']);
