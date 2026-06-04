'use strict';

angular.module('otournaments').factory('Otournaments', ['$resource',
  function ($resource) {
    return $resource('/api/otournaments/:tournamentId', {tournamentId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('DirectedTournaments', ['$resource',
  function ($resource) {
    return $resource('/api/users/me/directed-tournaments', {}, {query: {method: 'GET', isArray: false}});
  }
]).service('TournamentConstants', function() {
  var self = this;
  var define = function (obj, value, name) {
    Object.defineProperty(obj, name, {
      value: value,
      enumerable: true
    });
  };

  this.tournamentTypes = {};
  define(this.tournamentTypes, 'TOURNAMENT_ROUND_ROBIN', 'RR');
  define(this.tournamentTypes, 'TOURNAMENT_2ROUND_ROBIN', '2RR');
  define(this.tournamentTypes, 'TOURNAMENT_SINGLE_ELIM', 'SE');
  define(this.tournamentTypes, 'TOURNAMENT_GROUP_PLAYOFF', 'GP');
  define(this.tournamentTypes, 'TOURNAMENT_OTHERS', 'OT');
  this.allTournamentTypes = ['RR', '2RR', 'SE', 'GP', 'OT'];

  this.gameTimes = {};
  define(this.gameTimes, 'TIME_AM', 'A');
  define(this.gameTimes, 'TIME_PM', 'P');
  define(this.gameTimes, 'TIME_EV', 'E');
  this.allGameTimes = ['A', 'P', 'E'];

  this.visibilityValues = {};
  define(this.visibilityValues, 'VIEW_PUBLIC', 'P'); //open to public
  define(this.visibilityValues, 'VIEW_USER', 'U'); //authenticated user can view
  define(this.visibilityValues, 'VIEW_TOURNAMENT', 'T'); //tournament participate only
  this.allVisibilityValues = ['P', 'U', 'T'];

  this.liabilityTypes = {};
  define(this.liabilityTypes, 'PLAYER_RELEASE', 'P'); //each play must agree to release LIABILITY before the roster sealed date
  define(this.liabilityTypes, 'TEAM_RELEASE', 'T'); //each team must agree to release LIABILITY
  define(this.liabilityTypes, 'OFFLINE_RELEASE', 'O'); // handle liabiblity release offline
  this.allLiabilityTypes = ['P', 'T', 'O'];
  define(this, 'P', 'PLAYER_RELEASE'); //each play must agree to release LIABILITY before the roster sealed date
  define(this, 'T', 'TEAM_RELEASE'); //each team must agree to release LIABILITY
  define(this, 'O', 'OFFLINE_RELEASE');

  this.signUpTypes = {};
  define(this.signUpTypes, 'OPEN_SIGNUP', 'O'); //open to any players to join
  define(this.signUpTypes, 'INVITE_SIGNUP', 'I'); //join by invitation code
  this.allSignUpTypes = ['O', 'I'];

  this.genders = {};
  define(this.genders, 'GENDER_MALE', 'M');
  define(this.genders, 'GENDER_FEMALE', 'F');
  define(this.genders, 'GENDER_OPEN', 'O');
  this.allGenders = ['M', 'F', 'O'];
  define(this, 'M', 'GENDER_MALE');
  define(this, 'F', 'GENDER_FEMALE');
  define(this, 'O', 'GENDER_OPEN');
   
}).service('TournamentService', function() {
  var self = this;  
  self._data = {
      isTournamentDirector: function (user, otournament) {
        if (!otournament || !otournament.directors)
          return false;
        if (!user)
           return false; 
        for (var i = 0; i < otournament.directors.length; i++){   
          if ( user._id === otournament.directors[i]._id || user._id === otournament.directors[i] ) {
            return true;
          } 
        }
        return false; 
      }
    };
  return self._data;
});