'use strict';

angular.module('ogames').factory('Ogames', ['$resource',
  function ($resource) {
    return $resource('/api/ogames/:gameId', {gameId: '@_id'}, {
      update: {
        method: 'PUT'
      },
      query: {method: 'GET', isArray: false}
    });
  }
]).factory('OdivisionGames', ['$resource',
  function ($resource) {
    return $resource('/api/odivisions/:divisionId/ogames', {gameId: '@_id'}, {query: {method: 'GET', isArray: false}});
  }
]).factory('OgameService', ['$resource', '$http',
  function ($resource, $http) {
    return {
      ByTournament: $resource('/api/otournaments/:tournamentId/ogames', {tournamentId: '@tournamentId'}),
      ByTeam: $resource('/api/oteams/:teamId/ogames', {teamId: '@teamId'}),
      ByDivision: $resource('/api/odivisions/:divisionId/ogames', {divisionId: '@divisionId'}),
      ByClub: $resource('/api/oclub/:clubId/ogames', {clubId: '@clubId'}),
      ByOwner: $resource('/api/users/:ownerUserId/ownergames', {ownerUserId: '@ownerUserId'}),
      ByCoach: $resource('/api/users/:coachUserId/coachgames', {coachUserId: '@coachUserId'}),
      ByReferee: $resource('/api/users/:refereeUserId/refereegames', {refereeUserId: '@refereeUserId'}),
      ByPlayer: $resource('/api/users/:playerUserId/playergames', {playerUserId: '@playerUserId'}),
      getGameData: function (ogames, includeStaff) {
        var oneRow = [];
        var dataSet = [];
        var oneCell = null;
        ogames.forEach(function (ogame, index) {
          oneRow = [];
          oneRow.push(ogame.title);
           
          oneRow.push(ogame.homeTeam?ogame.homeTeam.shortName:'');
           
          oneRow.push(ogame.guestTeam?ogame.guestTeam.shortName:'');
           
          oneRow.push(ogame.homeTeamScore);
          oneRow.push(ogame.guestTeamScore);
          oneRow.push(ogame.startDate);
          oneRow.push(ogame.field?ogame.field.name:'');  
          oneRow.push(ogame.tournament?ogame.tournament.title:''); 
            
          
          oneRow.push(ogame.division?ogame.division.title:''); 
          
          if (ogame.referees && ogame.referees.length > 0) {
            oneCell = ogame.referees[0].displayName;
            for (var i = 1; i < ogame.referees.length; i++) {
              oneCell += ', ' + ogame.referees[i].displayName;
            }
            oneRow.push(oneCell);
          }
          else
            oneRow.push(''); 

          dataSet.push(oneRow);

        });
        return dataSet;
      },
      complete: function (gameId) {
        return $http.post('/api/ogames/' + gameId + '/complete', {});
      },
      cancel: function (gameId) {
        return $http.post('/api/ogames/' + gameId + '/cancel', {});
      },
      signup: function (gameId, teamId) {
        return $http.post('/api/ogames/' + gameId + '/signup', {team: teamId});
      },
      signout: function (gameId) {
        return $http.post('/api/ogames/' + gameId + '/signout', {});
      },
      checkIn: function (gameId, playerId, teamId) {
        return $http.post('/api/ogames/' + gameId + '/check-in', {player: playerId, team: teamId});
      },
      checkOut: function (gameId, playerId, teamId) {
        return $http.post('/api/ogames/' + gameId + '/check-out', {player: playerId, team: teamId});
      }
    };
  }

]).factory('TeamGameDetail', ['$resource',
  function ($resource) {
    return $resource('/api/ogames/:gameId/oteams/:teamSymbol', {gameId: '@gameId', teamSymbol: '@teamSymbol'}, {
      update: {
        method: 'PUT'
      }
    });
  }
]);