'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}

// Define team level
define('LEVEL_BEGINNER', 1);
define('LEVEL_RECREATION', 2);
define('LEVEL_CLUB', 3);
define('LEVEL_LEAGURE', 4);
define('LEVEL_PROFESSIONAL', 5);
define('TEAM_LEVELS', [1, 2, 3, 4, 5]);

//team status
define('TEAM_ACTIVE', 'A');
define('TEAM_RETIRED', 'D');
define('TEAM_STATUS', ['A', 'D']);


//join style
define('OPEN_SIGNUP', 'O'); //open to any players to join
define('INVITE_SIGNUP', 'I'); //join by invitation code
define('SIGNP_TYPES', ['O', 'I']);

//team profile status
define('PROFILE_CREATED', 'C');
define('PROFILE_VERIFIED', 'V');
define('PROFILE_STATUS', ['C', 'V']);

//team profile view scope
define('PROFILE_PUBLIC', 'P');
define('PROFILE_USER', 'U');
define('PROFILE_CLUB', 'C');

define('PROFILE_SCOPES', ['P', 'U', 'C']);

define('TEAM_SELECT_FIELDS', 'managers coaches captains gameCount tournamentCount winCount tieCount lossCount memberCount reviewCount name shortName imagePath statement score createdBy homeUniform guestUniform');
define('HOME_FIELD_SELECT_FIELDS', 'name description direction');

