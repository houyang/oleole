'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}

// Define player skill level
define('LEVEL_BEGINNER', 'B');
define('LEVEL_RECREATION', 'R');

define('LEVEL_HIGHSCHOOL', 'H');
define('LEVEL_CLUB', 'L');
define('LEVEL_COLLEGE', 'C');
define('LEVEL_PROFESSIONAL', 'P');
define('PLAYER_LEVELS', ['B', 'R', 'H', 'L', 'C', 'P']);


// Define player position role level
define('POS_GOALKEEPER', 'G');
define('POS_DEFENDER', 'D');
define('POS_MIDFIELDER', 'M');
define('POS_FORWARD', 'F');
define('PLAYER_POSITIONS', ['G', 'D', 'M', 'F']);


// Define player game position level
define('GAME_POS_GOAL', 'G');
define('GAME_POS_LB', 'LB');
define('GAME_POS_RB', 'RB');
define('GAME_POS_CD', 'CD');
define('GAME_POS_ST', 'ST');
define('GAME_POS_SW', 'SW');

define('GAME_POS_LM', 'LM');
define('GAME_POS_RM', 'RM');
define('GAME_POS_CM', 'CM');
define('GAME_POS_HM', 'HM');
define('GAME_POS_AM', 'AM');


define('GAME_POS_LF', 'LF');
define('GAME_POS_RF', 'RF');
define('GAME_POS_CS', 'CS');
define('GAME_POSITIONS', ['G', 'LB', 'RB', 'CD', 'ST', 'SW', 'LM', 'RM', 'CM', 'HM', 'AM', 'LF', 'RF', 'CS']);


define('PLAYER_ACTIVE', 'A');
define('PLAYER_RETIRED', 'D');
define('PLAYER_STATUS', ['A', 'D']);

define('PROFILE_CREATED', 'C');
define('PROFILE_VERIFIED', 'V');
define('PROFILE_STATUS', ['C', 'V']);

define('PROFILE_PUBLIC', 'P');
define('PROFILE_USER', 'U');
define('PROFILE_CLUB', 'C');
define('PROFILE_TEAM', 'T');

define('PROFILE_SCOPES', ['P', 'U', 'C', 'T']);

define('PLAYER_SELECT_FIELDS', 'user statement playerStatus profileStatus preferPosition playerLevel');