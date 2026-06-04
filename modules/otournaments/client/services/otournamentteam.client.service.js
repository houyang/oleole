'use strict';

angular.module('otournaments').factory('DivisionTeams', ['$resource',
  function($resource) {
    return $resource('/api/odivisions/:divisionId/oteams/:teamId', {}, {
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('TournamentTeams', ['$resource',
  function($resource) {
    return $resource('/api/otournaments/:tournamentId/oteams');
  }
]).factory('ParticipatingTournaments', ['$resource',
  function($resource) {
    return $resource('/api/oteams/:teamId/otournaments', {}, {
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('TournamentParticipations', ['$resource',
  function($resource) {
    return $resource('/api/otournament-participations/:tournamentParticipationId', {tournamentParticipationId: '@_id'});
  }
]).factory('TournamentTeamService', ['$http','$resource', function ($http, $resource) {
  return {
    ByDivision: $resource('/api/odivisions/:divisionId/oteams', {divisionId: '@divisionId'}),
    ByTournament: $resource('/api/otournaments/:tournamentId/oteams', {tournamentId: '@tournamentId'}),
    ByTournamentTeam: $resource('/api/otournaments/:tournamentId/oteams/:teamId', {tournamentId: '@tournamentId', teamId: '@teamId'}, {query: {method: 'GET', isArray: false}}),
    PlayersByTournamentTeam: $resource('/api/otournaments/:tournamentId/oteams/:teamId/players', {tournamentId: '@tournamentId', teamId: '@teamId'}, {query: {method: 'GET', isArray: false}}),
    StandingsByDivision: $resource('/api/odivisions/:divisionId/oteam-standings', {divisionId: '@divisionId'}),
    GroupStandingsByDivision: $resource('/api/odivisions/:divisionId/groupstandings', {divisionId: '@divisionId'}),
    GroupStandingsByTournament: $resource('/api/otournaments/:tournamentId/groupstandings', {tournamentId: '@tournamentId'}),
    acceptApplication: function(tournamentParticipationId) {
      return $http.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-application', {});
    },
    approvePlayers: function(tournamentParticipationId) {
      return $http.post('/api/otournament-participations/' + tournamentParticipationId + '/approve-players', {});
    },
    inviteTeam: function(divisionId, teamId) {
      return $http.post('/api/odivisions/' + divisionId + '/invite', {team: teamId});
    },
    acceptInvitation: function(divisionId, teamId, token, signupCode) {
      return $http.post('/api/odivisions/' + divisionId + '/oteams/' + teamId + '/accept-invitation', {token: token, signupCode: signupCode});
    },
    addOtmembersToTournament: function(tournamentParticipationId,otmembers) {
      return $http.post('/api/otournament-participations/' + tournamentParticipationId + '/otmembers', {otmembers: otmembers});
    },
    addAllPlayers: function(tournamentParticipationId) {
      return $http.post('/api/otournament-participations/' + tournamentParticipationId + '/add-all-players', {});
    },
    acceptTeamLiability: function(tournamentParticipationId) {
      return $http.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-liability', {});
    },
    acceptPlayerLiability: function(playerParticipationId) {
      return $http.post('/api/otournament-player-participations/' + playerParticipationId + '/accept-liability', {});
    },
    acceptTeamInsurance: function(tournamentParticipationId) {
      return $http.post('/api/otournament-participations/' + tournamentParticipationId + '/accept-insurance', {});
    },
    acceptPlayerInsurance: function(playerParticipationId) {
      return $http.post('/api/otournament-player-participations/' + playerParticipationId + '/accept-insurance', {});
    }
  };
}]).factory('TournamentPlayers', ['$resource',
  function($resource) {
    return $resource('/api/otournament-participations/:tournamentParticipationId/oplayers/:playerId', {}, {
      query: {method: 'GET', isArray: false}
    });
  }]).factory('TournamentSignedPlayers', ['$http','$resource',
  function($http, $resource) {
    return {
      ByTournament: $resource('/api/otournaments/:tournamentId/search-players', {}, {
        query: {method: 'GET', isArray: false}
      }),
      ByTournamentTeam: $resource('/api/otournaments/:tournamentId/oteams/:teamId/search-players', {}, {
        query: {method: 'GET', isArray: false}
      }),
      ByDivision: $resource('/api/odivisions/:divisionId/search-players', {}, {
        query: {method: 'GET', isArray: false}
      }),
      ByDivisionTeam: $resource('/api/odivisions/:divisionId/oteams/:teamId/search-players', {}, {
        query: {method: 'GET', isArray: false}
      }),
      ByPlayerUserId: $resource('/api/users/:userId/otournaments', {}, {
        query: {method: 'GET', isArray: false}
      }),
      ByTournamentTeamUserId: $resource('/api/users/:userId/otournaments/:tournamentId/oteams/:teamId', {tournamentId: '@tournamentId', teamId: '@teamId', userId: '@userId'}, {
        query: {method: 'GET', isArray: false} 
      }),
      selfUpdateTournamentPlayer: function(tournamentPlayer) {
        return $http.post('/api/otournament-player-participations/' + tournamentPlayer._id, tournamentPlayer);
      }
    };
  }
]).factory('TournamentTeamPlayers', ['$resource',
  function($resource) {
    return $resource('/api/otournaments/:tournamentId/oteams/:teamId/players', {}, {
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('TeamTournamentPlayers', ['$resource',
  function($resource) {
    return $resource('/api/oteams/:teamId/otournaments/:tournamentId/players', {}, {
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('PlayerParticipations', ['$resource',
  function($resource) {
    return $resource('/api/otournament-player-participations/:playerParticipationId', {playerParticipationId: '@_id'});
  }
]).factory('ParticipationCaptains', ['$resource',
  function($resource) {
    return $resource('/api/otournament-participations/:tournamentParticipationId/captains/:playerId', {}, {
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('OtournamentTeamConstants', function() {
  return {
    STATUS_ACTIVE: 'A',
    STATUS_APPLIED: 'C',
    statusDisplay: {
      A: 'vtournamentteamA',
      C: 'vtournamentteamC'
    }
  };
});
