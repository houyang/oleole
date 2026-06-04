'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}

// Define tournament types
define('TOURNAMENT_ROUND_ROBIN', 'RR', 'Round Robin');
define('TOURNAMENT_2ROUND_ROBIN', '2RR', 'Double Round Robin');
define('TOURNAMENT_SINGLE_ELIM', 'SE', 'Single Elimination');
define('TOURNAMENT_GROUP_PLAYOFF', 'GP', 'Group & Playoff');
define('TOURNAMENT_OTHERS', 'OT', 'Others');

define('TOURNAMENT_TYPES', ['RR', '2RR', 'SE', 'GP', 'OT']);


// status
define('STATUS_SIGNUP', 'S'); //open for team to sigup
define('STATUS_ROSTER', 'R'); //open for change the roster
define('STATUS_ON', 'O'); //teams and players are final
define('STATUS_COMPLETED', 'C');
define('STATUS_CANCELLED', 'D');
define('RUNNING_STATUS', ['S', 'R', 'O', 'C', 'D']);

//reliability release
define('PLAYER_RELEASE', 'P'); //each play must agree to release LIABILITY before the roster sealed date
define('TEAM_RELEASE', 'T'); //each team must agree to release LIABILITY
define('OFFLINE_RELEASE', 'O'); // handle liabiblity release offline
define('LIABILITY_TYPES', ['P', 'T', 'O']);

//insurance requirements
define('INSURANCE_REQUIRED', 'R'); //each player must have insurance
define('INSURANCE_NOTFORCED', 'N'); //player's responsibility
define('INSURANCE_TYPES', ['R', 'N']);

//join style
define('OPEN_SIGNUP', 'O'); //open to any players to join
define('INVITE_SIGNUP', 'I'); //join by invitation code
define('SIGNUP_TYPES', ['O', 'I']);

// profile status
define('PROFILE_CREATED', 'C');
define('PROFILE_VERIFIED', 'V');
define('PROFILE_STATUS', ['C', 'V']);

//tournament visibility
define('VIEW_PUBLIC', 'P'); //open to public
define('VIEW_USER', 'U'); //authenticated user can view
define('VIEW_TOURNAMENT', 'T'); //tournament participate only
define('VIEW_SCOPES', ['P', 'U', 'T']);


//game week days
define('DAY_MON', 'MON');
define('DAY_TUE', 'TUE');
define('DAY_WED', 'WED');
define('DAY_THU', 'THU');
define('DAY_FRI', 'FRI');
define('DAY_SAT', 'SAT');
define('DAY_SUN', 'SUN');
define('GAME_WEEKDAYS', ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);


//game time
define('TIME_AM', 'A');
define('TIME_PM', 'P');
define('TIME_EV', 'E');
define('GAME_TIME', ['A', 'P', 'E']);


//game gender condition
define('GENDER_MALE', 'M');
define('GENDER_FEMALE', 'F');
define('GENDER_OPEN', 'O');
define('GENDER_CONDITIONS', ['M', 'F', 'O']);
 
define('TOURNAMENT_SELECT_FIELDS', '_id title series seasonId imagePath directors createdBy sponsors organizer divisionCount organizerUrl signupType scheduleType startDate endDate roastSealDate');
define('DIVISION_SELECT_FIELDS', '_id title tournament registrationFee genderCondition minDOB maxDOB groups');
define('TOURNAMENT_PLAYER_SELECT_FIELDS', 'firstName lastName displayName jerseyNumber isGuest imagePath status tournament divisio team gameCount goalCount');