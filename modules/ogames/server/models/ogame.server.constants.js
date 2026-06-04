'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}

// Define GAME type
define('TYPE_PICKUP', 'P');
define('TYPE_LEAGUE', 'L');
define('TYPE_TOURNAMENT', 'T');
define('TYPE_SCRIMMAGE', 'S');
define('TYPE_OTHERS', 'O');
define('GAME_TYPES', ['P', 'L', 'T', 'S', 'O']);


// Define game's player scope
define('SCOPE_OPEN', 'O');
define('SCOPE_TEAM', 'T');
define('SCOPE_CLUB', 'C');
define('SCOPE_INVITATION', 'I');
define('GAME_SCOPES', ['O', 'T', 'C', 'I']);


//game status
define('GAME_SCHEDULED', 'A');
define('GAME_CANCELLED', 'D');
define('GAME_COMPLETED', 'C');
define('GAME_STATUS', ['A', 'D', 'C']);
//game rounds
define('GAME_ROUND_128', '128');
define('GAME_ROUND_64', '64');
define('GAME_ROUND_32', '32');
define('GAME_ROUND_16', '16');
define('GAME_ROUND_8', '8');
define('GAME_ROUND_4', '4');
define('GAME_ROUND_2', '2');
define('GAME_ROUND_1', '1'); 

define('GAME_ROUND_GROUP', 'G'); 
define('GAME_ROUND_CONSOLIDATION', 'C'); 
define('GAME_ROUNDS', ['128', '64', '32', '16', '8', '4', '2','1', 'G', 'C']);

//game signup
define('SIGNUP_REQUIRED', 'Y');
define('SIGNUP_NO', 'N');
define('GAME_SIGNUP', ['Y', 'N']);



//game check-in
define('CHECKIN_REQUIRED', 'Y');
define('CHECKIN_NO', 'N');
define('GAME_CHECKIN', ['Y', 'N']);


//game teams
define('TEAM_HOME', 'H');
define('TEAM_GUEST', 'G');
define('GAME_TEAMS', ['H', 'G']);
