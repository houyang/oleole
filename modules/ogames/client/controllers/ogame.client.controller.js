'use strict';

angular.module('ogames').controller('OgameController', ['$scope', '$window','$stateParams', '$state', '$http', '$location', '$translate', '$locale', 'Authentication', '$timeout', 'Ogames', 'OdivisionGames', 'Sponsors', 'Ofields', 'Oteams', 'Users', 'Oplayers', 'CoreService', 'LocationService', 'OgameService', 'Otmembers', 'OtmemberService', 'OtmemberConstants', 'Odivisions', 'Otournaments', 'DivisionTeams', 'OtournamentTeamConstants', 'TournamentDivisions', 'TournamentSignedPlayers', 'TeamGameDetail', 'TournamentConstants',
  function ($scope, $window, $stateParams, $state, $http, $location, $translate, $locale, Authentication, $timeout, Ogames, OdivisionGames, Sponsors, Ofields, Oteams, Users, Oplayers, CoreService, LocationService, OgameService, Otmembers, OtmemberService, OtmemberConstants, Odivisions, Otournaments, DivisionTeams, OtournamentTeamConstants, TournamentDivisions, TournamentSignedPlayers, TeamGameDetail, TournamentConstants) {
    $scope.authentication = Authentication;
    $scope.adv = {};
    $scope.gameTypes = ['P', 'L', 'T', 'S', 'O'];
    $scope.gameScopes = ['O', 'T', 'C', 'I'];
    $scope.CoreService = CoreService;

    $scope.viewMode = 'grid';
    $scope.sortType = 'title';
    $scope.sortReverse = false;
    $scope.filterKeyword = '';
    $scope.editMode = false;
    
    var loadGame = function (callback) {
      var onGameLoad = function (ogame) {
        $scope.newGameMode = false;
        $scope.ogame = ogame;
        $scope.tournamentGame = $scope.ogame.gameType === 'T';
        if (callback)
          callback(ogame);
      };
      if ($stateParams.gameId) {
        Ogames.get({gameId: $stateParams.gameId}, onGameLoad);
      }
    };

    var genQRCodePath = function (gameId) {
      var url = 'http://' + $location.host() +
        ($location.port() === 80 ? '' : (':' + $location.port())) + $state.href('ogame.view', {gameId: gameId});
      $scope.qrCodePath = '/api/barcode?bcText=' + url;
    };

    $scope.viewGame = function (cb) {
      $scope.isPlayer = Authentication.isPlayer();
      loadGame(function(ogame) {
        genQRCodePath($scope.ogame._id);
        if(cb) cb(ogame);
      });
    };

    $scope.timelineItemTypes = {goal: 'goal', redcard: 'redcard', yellowcard: 'yellowcard', substitution: 'substitution'};
    $scope.homeTeamClass = 'row';
    $scope.guestTeamClass = $scope.homeTeamClass + 'pull-right';
    $scope.viewTimeline = function() {
      $scope.viewGame(function(ogame) {
        $scope.timelineItems = [];

        if(ogame.goalRecords) {
          ogame.goalRecords.forEach(function(goalRecord) {
            goalRecord.timelineType = $scope.timelineItemTypes.goal;
            $scope.timelineItems.push(goalRecord);
          });
        }
        if(ogame.redRecords) {
          ogame.redRecords.forEach(function(redRecord) {
            redRecord.timelineType = $scope.timelineItemTypes.redcard;
            $scope.timelineItems.push(redRecord);
          });
        }
        if(ogame.yellowRecords) {
          ogame.yellowRecords.forEach(function(yellowRecord) {
            yellowRecord.timelineType = $scope.timelineItemTypes.yellowcard;
            $scope.timelineItems.push(yellowRecord);
          });
        }
        if(ogame.substitutions && ogame.substitutions.homeTeam) {
          ogame.substitutions.homeTeam.forEach(function(substitution) {
            substitution.timelineType = $scope.timelineItemTypes.substitution;
            $scope.timelineItems.push(substitution);
          });
        }
        if(ogame.substitutions && ogame.substitutions.guestTeam) {
          ogame.substitutions.guestTeam.forEach(function(substitution) {
            substitution.timelineType = $scope.timelineItemTypes.substitution;
            $scope.timelineItems.push(substitution);
          });
        }


      });
    };

    var loadLocations = function (ogame) {
      var address = ogame.address;

      if (!address) {
        return;
      }
      $scope.loadStates(address.country);
      if (typeof address.state === 'object') {
        $scope.loadCities(address.state._id);
      }

      if (typeof address.city === 'object') {
        $scope.loadDistricts(address.city._id);
      }
    };

    var loadDivision = function(callback) {
      var onLoad = function (odivision) {
        $scope.odivision = odivision;
        Otournaments.get({tournamentId: odivision.tournament._id}, function(otournament) {
          $scope.otournament = otournament;
          if (callback)
            callback();
        });
      };
      if ($stateParams.divisionId) {
        return Odivisions.get({divisionId: $stateParams.divisionId}, onLoad);
      }

      if ($stateParams.tournamentId || ($scope.ogame && $scope.ogame.tournament)) {
        Otournaments.get({tournamentId: $stateParams.tournamentId || $scope.ogame.tournament._id}, function(otournament) {
          $scope.otournament = otournament;
          if (callback)
            callback();
        });
      }
    };

    var prepareRefereesOptions = function() {
      return $scope.otournament.referees.map(function(referee) {
        var ticked = $scope.ogame.referees.some(function(gameReferee) {
          return gameReferee._id === referee._id;
        });

        return {_id: referee._id, name: referee.displayName, ticked: ticked};
      });
    };
    var initGroups = function(division){ 
      var groupOptions =[''];
      if (!division || !division.groups)
        return groupOptions;
       
      division.groups.forEach(function(group){
         groupOptions.push(group);
       });
      return groupOptions;
    };
    var initGameRounds = function(division){ 
      var roundOptions =[];
      if (!division)
        return roundOptions;
      
      if (division.scheduleType === TournamentConstants.TOURNAMENT_GROUP_PLAYOFF ){
        roundOptions.push({id:'G'});
      }
      roundOptions.push({id:'16'});
      roundOptions.push({id:'8'}); 
      roundOptions.push({id:'4'}); 
      roundOptions.push({id:'2'});
      roundOptions.push({id:'1'});  
      roundOptions.push({id:'C'});
      roundOptions.push({id:'32'});
      
      roundOptions.forEach(function(round){
        round.name = $translate.instant('vRound' + round.id);
      });
      console.log(roundOptions);
      return roundOptions;
    };
    
    $scope.newGame = function () {
      $scope.tournamentGame = $stateParams.divisionId || $stateParams.tournamentId;
      $scope.adv = {};
      $scope.newGameMode = true;
      $scope.ogame = {
        startDate: new Date().setMinutes(0),
        scope: 'T',
        gameLength: 90,
        signinType: 'N',
        checkinType: 'N',
        division: $stateParams.divisionId,
        referees: [],
        sponsors: []
      };
      $scope.ogame.gameType = $scope.tournamentGame ? 'T' : 'P';
      if ($stateParams.tournamentId && !$stateParams.divisionId) {
        TournamentDivisions.all({tournamentId: $stateParams.tournamentId, pagination: 0}, function(odivisions) {
          $scope.odivisions = odivisions;
          if (odivisions.length === 1) {
            $scope.ogame.division = odivisions[0]._id;
          }
        });
      }
      loadDivision(function() {
        $scope.tournamentReferees = prepareRefereesOptions(); 
        $scope.groupOptions = initGroups($scope.odivision);
        $scope.roundOptions = initGameRounds($scope.odivision);
      });
    };

    $scope.create = function () {
      var ogame;
      if ($scope.tournamentGame) {
        ogame = new OdivisionGames($scope.ogame);
        ogame.$save({divisionId: ogame.division}, function () {
          if ($stateParams.tournamentId) {
            return $state.go('otournaments.managedGames', {tournamentId: $stateParams.tournamentId});
          }
          $state.go('odivisions.managedGames', {divisionId: $stateParams.divisionId});
        }, function (errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      } else {
        ogame = new Ogames($scope.ogame);
        ogame.$save(function () {
          $state.go('ogames.myManagedGames', {gameId: ogame._id});
        }, function (errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      }
    };

    $scope.initBulkAdd = function() {
      $scope.bulkAddData = {};
      loadDivision();
      if ($stateParams.tournamentId && !$stateParams.divisionId) {
        $scope.tournamentMode = true;
        TournamentDivisions.all({tournamentId: $stateParams.tournamentId, pagination: 0}, function(odivisions) {
          $scope.odivisions = odivisions;
          if (odivisions.length === 1) {
            $scope.bulkAddData.odivision = odivisions[0]._id;
          }
        });
      }
    };

    $scope.bulkAdd = function() {
      if (!$stateParams.divisionId && !$scope.bulkAddData.odivision) {
        return;
      }

      $scope.results = null;
      $scope.error = null;

      if (!$scope.csvContent.length) {
        $scope.error = $translate.instant('enter_all_fields');
        return;
      }

      var result = Papa.parse($scope.csvContent);
      if (result.errors.length) {
        $scope.error = $translate.instant('csv.' + result.errors[0].code);
        return;
      }

      var rows = result.data.map(function(row) {
        return row.map(function(field) {
          return field.trim();
        });
      });

      $http.post(
        '/api/odivisions/' + ($stateParams.divisionId || $scope.bulkAddData.odivision) + '/ogames',
        rows
      ).then(function(response) {
          $scope.results = response.data;
        });
    };


    $scope.findOne = function () {
      $scope.isPlayer = Authentication.isPlayer();
      loadGame(function(ogame) {

      });
    };

    $scope.loadEditForm = function () {
      $scope.editForm = true;
      $scope.adv = {};
      loadGame(function (ogame) {
        loadLocations(ogame);
        $scope.odivision = ogame.division;
        
        $scope.groupOptions = initGroups($scope.odivision);
        $scope.roundOptions = initGameRounds($scope.odivision);
        loadDivision(function() {
          $scope.tournamentReferees = prepareRefereesOptions(); 
        });
      });
    };

    $scope.initUpdateResult = function() {
      loadGame(function(ogame) {
        if ($scope.tournamentGame) {
          Otournaments.get({tournamentId: ogame.tournament._id}, function(otournament) {
            $scope.otournament = otournament;
          });
        }
      });
    };

    /**
     * Calculates default points for tournament games based on the result
     */
    $scope.defaultPoints = function() {
      if (!$scope.tournamentGame) return;

      if ($scope.ogame.homeTeamScore === $scope.ogame.guestTeamScore) {
        $scope.ogame.homeTeamPoint = $scope.ogame.guestTeamPoint = $scope.otournament.tiePoints;
        return;
      }

      if ($scope.ogame.homeTeamScore > $scope.ogame.guestTeamScore) {
        $scope.ogame.homeTeamPoint = $scope.otournament.winPoints;
        $scope.ogame.guestTeamPoint = $scope.otournament.lossPoints;
      } else {
        $scope.ogame.guestTeamPoint = $scope.otournament.winPoints;
        $scope.ogame.homeTeamPoint = $scope.otournament.lossPoints;
      }
    };

    var search = function (service, prop, text, model, multiple, query, processor) {
      multiple = multiple || true;
      model = model || 'ogame';
      if (!text.length) {
        $scope[prop] = [];
        return;
      }

      var q = {keywords: text};
      if (prop === 'referees')
        q.role = 'referee';
      if(query) {
        q = query;
        q.keywords = text;
        if (prop === 'referees')
          q.role = 'referee';
      }

      service.query(q, function (resources) {

        if (processor) {
          resources = processor(resources);
        } else {
          resources = resources.data;
        }

        if (!$scope[model][prop] || !$scope[model][prop].length || !multiple) {
          $scope[prop] = resources;
          return;
        }

        if (!$scope[prop]) $scope[prop] = [];

        // if multiple inputs allowed
        // we need check if the option is already selected
        resources.forEach(function (resource) {
          var i = $scope[model][prop].findIndex(function(target) {
            return (target._id || target) === (resource._id || resource);
          });
          if (i > -1)
            return;

          $scope[prop].push(resource);
        });
      });
    };

    $scope.getTimeStamp = function(ms) {
      //return new Date(ms).toTimeString().split(' ')[0];
      return ms;
    };

    $scope.searchTeamOrTournamentPlayers = function(keyword, field) {
      if(!keyword) {
        return;
      }
      var gameType = $scope.ogame.gameType;
      var recordType = null;
      if($scope.recordMode.newRecord.goalRecords) {
        recordType = $scope.recordMode.newRecord.goalRecords;
      } else if($scope.recordMode.newRecord.redRecords) {
        recordType = $scope.recordMode.newRecord.redRecords;
      } else if($scope.recordMode.newRecord.yellowRecords) {
        recordType = $scope.recordMode.newRecord.yellowRecords;
      } else {
        recordType = $scope.recordMode.newRecord.substitutions;
      } 

      var team = $scope.oteam;
      if (recordType.team )
        team = $scope.teamFromSymbol(recordType.team );
      
      if(gameType === 'T') {
        search(TournamentSignedPlayers.ByTournamentTeam, field, keyword, null, null, {tournamentId:$scope.ogame.tournament._id, teamId:team._id },
          function(response) {
            response.data.forEach(function(doc) {
              // we need user id
              doc._id = doc.user._id || doc.user;
            });
            return response.data;
          }
        );
      } else {
        search(OtmemberService.teamPlayers, field, keyword, null, null, {teamId:team._id},
          function(response) {
            return response.data.map(function(doc) {
              doc.user.jerseyNumber = doc.jerseyNumber;
              return doc.user;
            });
          }
        );
      }
    };


    $scope.searchSponsors = function (text) {
      search(Sponsors, 'sponsors', text);
    };

    $scope.searchReferees = function(text) {
      search(Users, 'referees', text);
    };

    $scope.searchOfields = function(text) {
      if (!text.length) return;

      Ofields.query({keywords: text}, function (result) {
        $scope.ofields = result.data;
      });
    };

    $scope.searchOfTeams = function(text) {
      if (!text.length) return;

      if ($scope.ogame.division) {
        var divisionId = $scope.ogame.division._id || $scope.ogame.division;
        return DivisionTeams.query({divisionId: divisionId, keywords: text, status: OtournamentTeamConstants.STATUS_ACTIVE}, function(result) {
          $scope.oteams = result.data.map(function(tournamentTeam) {
            return tournamentTeam.team;
          });
        }, function(err) {
          $scope.error = err.data.message;
        });
      }

      Oteams.query({keywords: text}, function (result) {
        $scope.oteams = result.data;
      });
    };

    var _searchGames = function (q) {

      q.limit = 12;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          q.page = $scope.pagination.currentPage;
          Ogames.query(q, function (result) {

            $scope.ogames = result.data; 
            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();

    };

    $scope.search = function () {
      var q = {};
      if ($stateParams.keywords)
        $scope.adv.keywords = $stateParams.keywords;
      if ($scope.adv.keywords !== '') {
        q.keywords = $scope.adv.keywords;
      }
      _searchGames(q);

    };
    var gamesByUserQuery = function (q, serviceReqName) {

      q.limit = 128;
      $scope.pagination = {
        currentPage: 1,
        pageChanged: function () {
          q.page = $scope.pagination.currentPage;
          OgameService[serviceReqName].get(q, function (result) {
            $scope.ogames = result.data;

            $scope.pagination.perPage = result.limit;
            $scope.pagination.totalItems = result.total;
          }, function (httpErrorResponse) {
            $scope.error = httpErrorResponse.message;
          });
        }
      };
      $scope.pagination.pageChanged();
    };

    var gamesByCoach = function (coachUserId) {
      if (!coachUserId) {
        $scope.error = 'iNoCoach';
        return;
      }
      var q = {coachUserId: coachUserId};
      return gamesByUserQuery(q, 'ByCoach');

    };

    var gamesByPlayer = function (playerUserId) {
      if (!playerUserId) {
        $scope.error = 'iNoPlayer';
        return;
      }
      var q = {playerUserId: playerUserId};

      return gamesByUserQuery(q, 'ByPlayer');
    };



    $scope.myPlayerGames = function () {
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }
      return gamesByPlayer($scope.authentication.user._id);

    };

    var gamesByReferee = function (refereeUserId) {
      if (!refereeUserId) {
        $scope.error = 'iNoReferee';
        return;
      }
      var q = {refereeUserId: refereeUserId};
      return gamesByUserQuery(q, 'ByReferee');
    };



    $scope.myRefereeGames = function () {
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }
      return gamesByReferee($scope.authentication.user._id);

    };
    $scope.myCoachGames = function () {

      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }

      return gamesByCoach($scope.authentication.user._id);

    };

    var gamesByOwner = function (ownerUserId) {
      if (!ownerUserId) {
        $scope.error = 'iNoUser';
        return;
      }
      var q = {ownerUserId: ownerUserId};
      return gamesByUserQuery(q, 'ByOwner');
    };



    $scope.myOwnerGames = function () {
      if (!$scope.authentication.user) {
        return $state.go('authentication.signin', {redirectUrl: $location.url()});
      }
      return gamesByOwner($scope.authentication.user._id);

    };

    $scope.teamGames = function () {
      if (!$stateParams.teamId){
        $scope.error = 'iNoTeam';
        return;
      }
      var q = {};
      q.team = $stateParams.teamId;
      _searchGames(q);
    };

    $scope.joinTeam = function () {
      OtmemberService.apply($scope.ogame._id)
        .then(function(response) {
          $scope.otmember = response.data;
        });
    };

    $scope.isOpen = {
      startDate: false,
      startedDate: false,
      endedDate: false
    };

    $scope.openCalendar = function(e, prop) {
      e.preventDefault();
      e.stopPropagation();

      $scope.isOpen[prop] = true;
    };

    $scope.date = {};

    $scope.date.disabled = function(date, mode) {
      return false; //( mode === 'day' && ( date.getDay() === 0 || date.getDay() === 6 ) );
    };
    $scope.date.toggleMin = function() {
      $scope.date.minDate = new Date();

    };
    $scope.date.toggleMin();
    $scope.date.toggleMax = function() {
      $scope.maxDate = new Date();
      $scope.maxDate.setFullYear($scope.maxDate.getFullYear() + 1);

    };
    $scope.date.toggleMax();

    $scope.date.openStartDatePicker = function($event) {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.date.startDatePickerOpened = true;
    };

    $scope.date.openEndDatePicker = function($event) {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.date.endDatePickerOpened = true;
    };

    $scope.date.dateOptions = {
      formatYear: 'yyyy',
      startingDay: 1
    };
    $scope.date.dateFormat = 'yyyy-MM-dd';

    $scope.remove = function() {
      var confirm = $window.confirm($translate.instant( 'qDeleteGame'));
      if(!confirm) {
        return;
      }

      $scope.ogame.$remove(function() {
        $state.go('ogames.myManagedGames');
      });
    };

    $scope.update = function () {
      delete $scope.ogame.__v;
      $scope.ogame.$update(function () {
        if ($scope.tournamentGame) {
          return $state.go('odivisions.managedGames', {divisionId: $scope.ogame.division._id});
        }
        $state.go('ogames.myManagedGames', {gameId: $scope.ogame._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };

    var _updateResult = function(cb) {
      delete $scope.ogame.__v;
      $scope.ogame.$update(function () {
        //$state.go('ogames.view', {gameId: $scope.ogame._id});
        //$window.history.back();
        $scope.msg = 'iGameRecordCompleted';
        if (cb)
          cb();
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };
    $scope.updateResult = function() {
      return _updateResult();
    };

    $scope.completeGame = function() {
      return _updateResult(function(){
        OgameService.complete($scope.ogame._id);
        $scope.ogame.status = 'C';
        $scope.msg = 'iGameCompleted';
      });
      
    };
       
    

    $scope.loadStates = function (country) {
      LocationService.stateListOfCountry(country).then(function (states) {
        $scope.adv.statesOfCountry = states;
        CoreService.setSelectedState($scope.ogame.address, states);
      });
    };

    $scope.loadCities = function (state) {
      LocationService.cityListOfCountry(state).then(function (cities) {
        $scope.adv.citiesOfCountry = cities;
        CoreService.setSelectedCity($scope.ogame.address, cities);
      });
    };

    $scope.loadDistricts = function (city) {
      LocationService.districtListOfCountry(city).then(function (districts) {
        $scope.adv.districtsOfCountry = districts;
        CoreService.setSelectedDistrict($scope.ogame.address, districts);
      });
    };

    var getTournamentTeamData = function(otournamentTeams, includeStaff){
      var oneRow = [];
      var dataSet = [];
      var oneCell = null;
      otournamentTeams.forEach(function(otournamentTeam, index){
        var i = 0;
        oneRow =[];
        oneRow.push(otournamentTeam.team.name);
        oneRow.push(otournamentTeam.division.title);
        if (otournamentTeam.managers && otournamentTeam.managers.length > 0) {
          oneCell = otournamentTeam.managers[0].displayName;
          for ( i = 1; i < otournamentTeam.managers.length; i++) {
            oneCell += ', ' + otournamentTeam.managers[i].displayName;
          }
          oneRow.push(oneCell);
        }
        else
          oneRow.push('');

        oneRow.push($translate.instant('vTorunamentTeamStatus' + otournamentTeam.status));
        if (includeStaff){
          if (otournamentTeam.coaches && otournamentTeam.coaches.length > 0) {
            oneCell = otournamentTeam.coaches[0].displayName;
            for ( i = 1; i < otournamentTeam.coaches.length; i++) {
              oneCell += ', ' + otournamentTeam.coaches[i].displayName;
            }
            oneRow.push(oneCell);
          }
          else
            oneRow.push('');

          if (otournamentTeam.captains && otournamentTeam.captains.length > 0) {
            oneCell = otournamentTeam.captains[0].displayName;
            for ( i = 1; i < otournamentTeam.captains.length; i++) {
              oneCell += ', ' + otournamentTeam.captains[i].displayName;
            }
            oneRow.push(oneCell);
          }
          else
            oneRow.push('');

          if (otournamentTeam.players && otournamentTeam.players.length > 0) {
            oneCell = otournamentTeam.players[0].displayName;
            for (i = 1; i < otournamentTeam.players.length; i++) {
              oneCell += ', ' + otournamentTeam.players[i].displayName;
            }
            oneRow.push(oneCell);
          }
          else
            oneRow.push('');
        }

        dataSet.push(oneRow);

      });
      return dataSet;
    };

    $scope.downloadManagedGames = function() {
      if (!$scope.ogames || $scope.ogames.length === 0)
        return;
      var data = OgameService.getGameData($scope.ogames);
      $scope.CoreService.downloadData(data, 'oleole-managed-games.csv');
    };

    $scope.teamFromSymbol = function(symbol, ogame) {
      ogame = ogame || $scope.ogame;
      if (symbol === 'H') {
        return ogame.homeTeam;
      }

      return ogame.guestTeam;
    };

    var recordMode = {
      fields: ['goalRecords', 'redRecords', 'yellowRecords', 'substitutions', 'comments', 'gameComments'],
      requiredFields: {
        goalRecords: ['team', 'player'],
        redRecords: ['team', 'player'],
        yellowRecords: ['team', 'player'],
        substitutions: ['player', 'assistedBy'],
        gameComments: ['time', 'comment'],
        comments: ['time', 'comment']
      },
      preAddProcessor: {
        goalRecords: function(record) {
          if (record.assistedBy && record.assistedBy._id === record.player._id) {
            $scope.recordMode.validationErrors.goalRecords.assistedBy = [$translate.instant('game_result.scorer_and_assister_cant_be_same')];
            return false;
          }

          return record;
        },
        substitutions: function(record) {
           
          record.replaced = JSON.parse(JSON.stringify(record.player));
          record.replacedBy = JSON.parse(JSON.stringify(record.assistedBy));

          if (record.replacedBy && record.replacedBy._id === record.replaced._id) {
            $scope.recordMode.validationErrors.substitutions.assistedBy = [$translate.instant('game_result.replacer_must_be_diff')];
            return false;
          }

          delete record.player;
          delete record.assistedBy;

          return record;
        }
      }
    };

    $scope.recordMode = {
      isAddMode: {},
      newRecord: {},
      submitted: {},
      validationErrors: {}
    };

    $scope.showAddRecordMode = function(field) {
      $scope.recordMode.isAddMode[field] = true;
      $scope.recordMode.newRecord[field] = {};
      $scope.recordMode.submitted[field] = false;
    };

    $scope.hideAddRecordMode = function(field) {
      $scope.recordMode.isAddMode[field] = false;
    };

    $scope.addRecord = function(field, ob) {
      ob = ob || $scope.ogame;
      $scope.recordMode.submitted[field] = true;
      var record = $scope.recordMode.newRecord[field];

      $scope.recordMode.validationErrors[field] = {};
      var validationError = false;

      recordMode.requiredFields[field].forEach(function(subField) {
        $scope.recordMode.validationErrors[field][subField] = [];

        if (!record[subField]) {
          $scope.recordMode.validationErrors[field][subField].push($translate.instant('deFieldRequired'));
          validationError = true;
        }
      });

      if (record.time < 1 || record.time > $scope.ogame.gameLength) {
        $scope.recordMode.validationErrors[field].time = [$translate.instant('game_result.recordTimeRangeError')];
        validationError = true;
      }

      if (validationError) return;

      if (recordMode.preAddProcessor[field]) {
        record = recordMode.preAddProcessor[field](record);
        console.log($scope.recordMode.validationErrors);
        if (!record) return;
      }

      if(!ob[field]) {
        ob[field] = [];
      }

      ob[field].push(record);
      $scope.recordMode.isAddMode[field] = false;
    };

    $scope.removeRecord = function(field, $index, ob) {
      ob = ob || $scope.ogame;
      if(!ob[field]) {
        return;
      }
      ob[field].splice($index, 1);
    };

    /*$scope.searchPlayers = function(text, symbol) {
      if (!text.length) return;

      var oteam = $scope.teamFromSymbol(symbol);

      var callback = function(users) {
        if (!$scope.ogameCoachDetails.players || !$scope.ogameCoachDetails.players.length) {
          $scope.players = users;
          return;
        }

        $scope.players = [];

        users.forEach(function (user) {
          var i = $scope.ogameCoachDetails.players.findIndex(function(player) {
            return player._id === user._id;
          });
          if (i > -1)
            return;

          $scope.players.push(user);
        });
      };

      if ($scope.tournamentGame) {
        return TournamentSignedPlayers.ByDivisionTeam.query({divisionId: $scope.ogame.division._id, teamId: oteam._id, keywords: text}, function(result) {
          var users = result.data.map(function(row) {
            row._id = row.user;
            return row;
          });
          callback(users);
        });
      }

      OtmemberService.teamPlayers.query({teamId: oteam._id, keywords: text}, function(result) {
        var users = result.data.map(function(row) {
          return row.user;
        });
        callback(users);
      });
    };*/

    $scope.cancel = function (){
      $window.history.back();
    };

    $scope.initGameCoachDetails = function() {
      $scope.formations = [
        '4-4-2',
        '4-2-3-1',
        '4-3-3',
        '5-4-1',
        '5-3-2',
        '3-4-3',
        '4-5-1',
        '3-5-2',
        '4-3-2-1',
        '4-1-2-1-2',
        '3-3-3-1',
        '3-4-1-2'
      ];
      $scope.players = [];
      loadGame(function(ogame) {

        $scope.oteam = $scope.ogame.homeTeam;
        if ($stateParams.teamSymbol === 'G')
          $scope.oteam = $scope.ogame.guestTeam;

        var authorize = function() {
          if (ogame.isGranted) {
            return true;
          }

          if ($stateParams.teamSymbol === 'H' ){
            return ogame.homeTeam && ogame.homeTeam.isGranted;
          }

          return $stateParams.teamSymbol === 'G' && ogame.guestTeam && ogame.guestTeam.isGranted;
        };


        if (!authorize()) {
          return $state.go('unauthorized');
        }

        $scope.buildSquadOptions = function() {
          $timeout(function() {
            $scope.multiselect.squad = $scope.multiselect.players.map(function(player1) {
              player1.selected = $scope.multiselect.startingTeam.some(function(player2) {
                return player1._id === player2._id;
              });
              return player1;
            });
          });
        };

        var findAllPlayers = function() {
          $scope.multiselect = {};
          var callback = function(players) {
            $scope.multiselect.allPlayers = players.map(function(player1) {
              player1.ticked = $scope.ogameCoachDetails.players.some(function(player2) {
                return player1._id === player2._id;
              });
              return player1;
            });
            $scope.multiselect.squad = $scope.ogameCoachDetails.players.map(function(player1) {
              player1.selected = $scope.ogameCoachDetails.startingTeam.some(function(player2) {
                return player1._id === player2._id;
              });
              return player1;
            });
            //console.log($scope.ob.startingTeam);
            //console.log($scope.ob.players[0].selected);
          };

          if ($scope.tournamentGame) {
            TournamentSignedPlayers.ByDivisionTeam.query({divisionId: $scope.ogame.division._id, teamId: $scope.oteam._id}, function(result) {
              var users = result.data.map(function(row) {
                row._id = row.user;
                return row;
              });
              callback(users);
            });
          } else {
            OtmemberService.teamPlayers.query({teamId: $scope.oteam._id}, function(result) {
              var users = result.data.map(function(row) {
                row.user.jerseyNumber = row.jerseyNumber;
                return row.user;
              });
              callback(users);
            });
          }
        };

        TeamGameDetail.get({gameId: $stateParams.gameId, teamSymbol: $stateParams.teamSymbol}, function(gameCoachDetails) {
          $scope.ob = $scope.ogameCoachDetails = gameCoachDetails;
          findAllPlayers();
        });
      });
    };

    $scope.updateGameCoachDetails = function() {
      $scope.ogameCoachDetails.players = $scope.multiselect.players;
      $scope.ogameCoachDetails.startingTeam = $scope.multiselect.startingTeam;

      $scope.ogameCoachDetails.$update(function () {
        $window.history.back();
        //$state.go('ogames.view', {gameId: $scope.ogame._id});
      }, function (errorResponse) {
        $scope.error = errorResponse.data.message;
      });
    };
  }
]);