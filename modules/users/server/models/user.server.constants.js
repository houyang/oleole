'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}
//id type
define('ID_TYPE_DRIVER_LICENSE', 'DL');
define('ID_TYPE_PASSPORT', 'PP');
define('ID_TYPE_STUDENT', 'SI');
define('ID_TYPE_CITIZEN', 'CI');
define('ID_TYPE_OTHERS', 'OI');
define('ID_TYPEs', ['DL', 'PP', 'SI', 'CI', 'OI']);

// Define user roles
define('ROLE_USER', 'user');
define('ROLE_PLAYER', 'player');
define('ROLE_REFEREE', 'referee');
define('ROLE_COACH', 'coach');
define('ROLE_MANAGER', 'manager');
define('ROLE_DIRECTOR', 'director');
//Define admin roles
define('ROLE_OPERATOR', 'operator');
define('ROLE_ADMIN', 'admin');

define('FUNC_ROLES', ['player', 'referee', 'coach', 'manager', 'director']);

define('USER_ROLES', ['user', 'player', 'referee', 'coach', 'manager', 'director']);


define('CLUB_ROLES', ['player', 'coach', 'manager']);

define('ADMIN_ROLES', ['operator', 'admin']);

define('USER_POPULATE_OPTION_DEFAULT', {path: 'address', select: 'country state city district streetAddress zipcode'});
define('USER_SEARCH_FIELDS', 'displayName username imagePath status firstName lastName');

define('USER_TEAMATES_SELECT_FIELDS', 'firstName lastName email cellphone birthday idType idLast gender displayName username imagePath status');
define('USER_SELECT_FIELDS', 'displayName username imagePath status firstName lastName');
