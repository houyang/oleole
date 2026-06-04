'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}


define('STATUS_ACTIVE', 'A');
define('STATUS_DELETED', 'D');
define('STATUS_WITHDRAW', 'C');
define('COMMENT_STATUS', ['A', 'D', 'C']);

define('VOTE_GOOD', 'G');
define('VOTE_BAD', 'B');
define('VOTE_NEUTRAL', 'N');
define('COMMENT_VOTES', ['G', 'B', 'N']);


define('CATEGORY_PLAYER', 'PL');
define('CATEGORY_GAME', 'GA');
define('CATEGORY_TEAM', 'TE');
define('CATEGORY_CLUB', 'CL');
define('CATEGORY_TOURNAMENT', 'TO');
define('CATEGORY_FIELD', 'FI');
define('COMMENT_CATEGORIES', ['PL', 'GA', 'TE', 'CL', 'TO', 'FI']);

define('PROFILE_SCOPES', ['P', 'U', 'C', 'T']);