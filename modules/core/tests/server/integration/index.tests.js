'use strict';

var should = require('should'),
    request = require('supertest'),
    path = require('path'),
    _ = require('lodash'),
    child_process = require("child_process"),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Oplayer = mongoose.model('Oplayer'),
    Oteam = mongoose.model('Oteam'),
    Ogame = mongoose.model('Ogame'),
    Oreferee = mongoose.model('Oreferee'),
    Ofield = mongoose.model('Ofield'),
    Otmember = mongoose.model('Otmember'),
    Otournament = mongoose.model('Otournament'),
    Odivision = mongoose.model('Odivision'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    OtournamentPlayer = mongoose.model('OtournamentPlayer'),
    Promise = require('promise'),
    helper = require(path.resolve('./modules/core/tests/server/helper')),
    moduleHelpers = require('./helper'),
    express = require(path.resolve('./config/lib/express')),
    errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager')),
    teamTest = require('./teams');

var otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants'));
var otournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants'));
var tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants'));
var gameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants'));


/**
 * test data
 */
var teamsData = require(path.resolve('./data/tests/teams.json'));
var managersData = require(path.resolve('./data/tests/managers.json'));
var playersData = require(path.resolve('./data/tests/players.json'));
var directorsData = require(path.resolve('./data/tests/directors.json'));
var tournamentsData = require(path.resolve('./data/tests/tournaments.json'));
var divisionData = require(path.resolve('./data/tests/divisions.json'));
var gamesData = require(path.resolve('./data/tests/games.json'));
var fieldsData = require(path.resolve('./data/tests/fields.json'));
var refereesData = require(path.resolve('./data/tests/referees.json'));


var signIn = function(credentials) {
  return helper.signIn(agent, credentials);
};


var signUp = function(user) {
  return helper.signUp(agent, user);
};


var createdTeams = [];
function createTeams(managers) {
  return managers.reduce(function(promise, manager, index) {
    return promise.then(function() {
      return teamTest.createTeam(agent,teams[index], manager,'/api/oteams', 201).then(function(res) {
        createdTeams.push(res.body._id);
        return res.body.createdBy.username.should.be.exactly(manager.username);
      });
    });
  }, Promise.resolve());
}

var createdFields = [];
function createFields(director, fields) {
  return fields.reduce(function(promise, field, index) {
    return promise.then(function() {
      return signIn(director).then(function(res) {
        return moduleHelpers.createDocument(agent, field, '/api/ofields', 201);
      }).then(function(res) {
        createdFields.push(res.body._id);
        return res.body.createdBy.username.should.be.exactly(director.username);
      });
    });
  }, Promise.resolve());
}



function getTeams(teams) {
  return teams.reduce(function(promise, team, index) {
    return promise.then(function() {
      return moduleHelpers.loadDocument(agent,team,'/api/oteams/', 200);
    }).then(function(res) {
      return res.body.managers[0].username.should.be.exactly(managers[index].username);
    });
  }, Promise.resolve());
}

function signUpPlayers(players) {
  return players.reduce(function(promise, player, index) {
    return promise.then(function() {
      player.verifyPassword = player.password;
      return signUp(player)
          .then(function (res) {
            res.body.roles.should.be.eql(['user', 'player']);
            return res.body.should.have.property('roles').with.lengthOf(2);
          });
    });
  }, Promise.resolve());
}

var createdReferees = [];
function signUpRefrees(referees) {
  return referees.reduce(function(promise, refree, index) {
    return promise.then(function() {
      refree.verifyPassword = refree.password;
      return signUp(refree)
          .then(function (res) {
            createdReferees.push(res.body._id);
            res.body.roles.should.be.eql(['user', 'referee']);
            return res.body.should.have.property('roles').with.lengthOf(2);
          });
    });
  }, Promise.resolve());
}




function signUpDirectors(directors) {
  return directors.reduce(function(promise, director, index) {
    return promise.then(function() {
      director.verifyPassword = director.password;
      return signUp(director)
          .then(function (res) {
            res.body.roles.should.be.eql(['user', 'director']);
            return res.body.should.have.property('roles').with.lengthOf(2);
          });
    });
  }, Promise.resolve());
}

function signUpManagers(managers) {
  return managers.reduce(function(promise, manager, index) {
    return promise.then(function() {
      manager.verifyPassword = manager.password;
      return signUp(manager)
          .then(function (res) {
            res.body.roles.should.be.eql(['user', 'manager']);
            return res.body.should.have.property('roles').with.lengthOf(2);
          });
    });
  }, Promise.resolve());
}

function signInPlayers(players) {
  return players.reduce(function(promise, player, index) {
    return promise.then(function() {
      return signIn(player);
    });
  }, Promise.resolve());
}

function signInManagers(managers) {
  return managers.reduce(function(promise, manager, index) {
    return promise.then(function() {
      return signIn(manager);
    });
  }, Promise.resolve());
}

function getPlayers(query) {
  return moduleHelpers.loadDocuments(agent, query, '/api/oplayers', 200);
}

function invitePlayers(manager, team, playerUsers) {

  return signIn(manager)
        .then(function() {
          return playerUsers.reduce(function(promise, playerUser, index) {
            return promise.then(function () {
              return moduleHelpers.createDocument(agent, {user: playerUser._id}, '/api/oteams/' + team + '/invite-user', 200);
            });
          }, Promise.resolve());
        });
}

function invitePlayersByManagers(managers, teams) {
  return managers.reduce(function (promise, manager, index) {
    return promise.then(function () {
      return getPlayers({keywords: 'test_team' + index, limit: 20}).then(function (res) {
        var playerUsers = res.body.data.map(function (player) {
          return player.user;
        });
        return invitePlayers(manager, teams[index], playerUsers);
      });

    });
  }, Promise.resolve());

}

function getTeamIndexForPlayer(player) {
  var teamIndex = parseInt(player.username.slice(-1),10)-1;
  return teamIndex;
}

function applyToTeams(players, createdTeams) {
  return players.reduce(function(promise, player, pIndex) {
    return promise.then(function() {
      return signIn(player).then(function() {
        var teamIndex = getTeamIndexForPlayer(player);
        return moduleHelpers.createDocument(agent, {}, '/api/oteams/' + createdTeams[teamIndex] + '/oplayers/apply', 201);
      }).then(function(res) {
        res.body.user.username.should.be.exactly(String(player.username));
        return moduleHelpers.loadDocument(agent,res.body._id,'/api/otmembers/',200);
      });
    });
  }, Promise.resolve());
}

function acceptPlayerApplication(otmembers) {
  return otmembers.reduce(function(promise, otmember, index) {
    return promise.then(function() {
      return moduleHelpers.createDocument(agent, {}, '/api/otmembers/' + otmember._id + '/accept-application', 200);
    });
  }, Promise.resolve());

}


function acceptApplications(managers) {
  return managers.reduce(function(promise, manager, index) {
    return promise.then(function() {
      return signIn(manager).then(function() {
        return moduleHelpers.loadDocuments(agent,{status: otmemberCons.STATUS_APPLIED, limit: 20},'/api/oteams/' + createdTeams[index] + '/oplayers',200);
      }).then(function(res) {
        var otmembers = res.body.data;
        return acceptPlayerApplication(otmembers);
      });
    });
  }, Promise.resolve());

}


var director1Tournaments = [];
var director2Tournaments = [];
var allTournaments = [];
function createTournaments(tournaments, director) {
  return tournaments.reduce(function(promise, tournament, index) {
    return promise.then(function() {
      return signIn(director).then(function() {
        //make one tournament invitation type and one open. the default is open
        if(index === 1) {
          tournament.signupType = otournamentCons.INVITE_SIGNUP;
        }
        return moduleHelpers.createDocument(agent,tournament,'/api/otournaments/',201);
      }).then(function(res) {
        if(director.username === 'director101') {
          director1Tournaments.push(res.body._id);
        } else {
          director2Tournaments.push(res.body._id);
        }
        allTournaments.push(res.body._id);
        return res.body.createdBy.username.should.be.exactly(String(director.username));
      });
    });
  }, Promise.resolve());
}

var createdDivisions = [];
function createDivision(division, tournamentId, director) {
  return signIn(director).then(function() {
    return moduleHelpers.createDocument(agent,division,'/api/otournaments/'+tournamentId+'/odivisions',201);
  }).then(function(res) {
    createdDivisions.push(res.body._id);
    return res.body.tournament._id.should.be.exactly(String(tournamentId));
  });
}

function inviteTeams(teams, division, director) {
  return teams.reduce(function(promise, team, index) {
    return promise.then(function() {
      return signIn(director).then(function() {
        return moduleHelpers.createDocument(agent,{team: team},'/api/odivisions/' + division+ '/invite', 200);
      }).then(function(res) {
        return res.body.message.should.equal('The team has been invited to the division');
      })
    });
  }, Promise.resolve());
}

var tournamentParticipations = [];
function teamsApplyToDivision(managers, division){
  return managers.reduce(function(promise, manager, index) {
    return promise.then(function() {
      return signIn(manager).then(function() {
          return moduleHelpers.createDocument(agent,{oteam:createdTeams[index]},'/api/odivisions/' + division + '/oteams', 201);
        }).then(function(res) {
          tournamentParticipations.push(res.body._id);
          return res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_APPLIED);
        });
    });
  }, Promise.resolve());
}


function tournamentAcceptApplications(tournamentTeams, director) {
  return tournamentTeams.reduce(function(promise, tournamentTeam, index) {
    return promise.then(function() {
      return signIn(director).then(function() {
          return moduleHelpers.createDocument(agent,{},'/api/otournament-participations/' + tournamentTeam + '/accept-application', 200);
        }).then(function(res) {
          return res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_ACTIVE);
        });
    });
  }, Promise.resolve());
}


function approvePlayers(tournamentTeams, director) {
  return tournamentTeams.reduce(function(promise, tournamentTeam, index) {
    return promise.then(function() {
      return signIn(director).then(function() {
        return moduleHelpers.createDocument(agent,{},'/api/otournament-participations/' + tournamentTeam + '/approve-players', 200);
      }).then(function(res) {
        return res.body.status.should.be.exactly(tournamentTeamCons.TEAM_STATUS_ACTIVE);
      });
    });
  }, Promise.resolve());

}

function getTeamCombinations() {
  var teamCombination = [];
  for(var i = 0; i<6; i++) {
    for(var j =0; j<6; j++) {
      if(i !== j && i < j) {
        teamCombination.push([createdTeams[i], createdTeams[j]]);
      }
    }
  }
  return teamCombination;
}

function getRefreeCombinations() {
  var refreeCombinations = [];
  for(var i = 0; i<4; i++) {
    for(var j =0; j<4; j++) {
      if(i !== j && i < j) {
        refreeCombinations.push([createdReferees[i], createdReferees[j]]);
      }
    }
  }
  return refreeCombinations;
}

var createdGames = [];
function createTournamentGames(games, division, director) {
  return games.reduce(function(promise, game, index) {

    return promise.then(function() {
      return signIn(director)
          .then(function() {
            game.homeTeam = getTeamCombinations()[index][0];
            game.guestTeam = getTeamCombinations()[index][1];
            return moduleHelpers.createDocument(agent,game,'/api/odivisions/' + division + '/ogames', 201);
          }).then(function(res) {
            res.body.createdBy.username.should.be.exactly(String(director.username));
            res.body.gameType.should.be.exactly(gameCons.TYPE_TOURNAMENT);
            res.body.status.should.be.exactly(gameCons.GAME_SCHEDULED);
            game._id = res.body._id;
            game.referees = getRefreeCombinations()[index <= 5 ? index: index - getRefreeCombinations().length ];
            return moduleHelpers.updateDocument(agent, game, '/api/ogames/', 200);
          }).then(function(res) {
            createdGames.push(res.body);
            return res.body.referees.length.should.be.exactly(2);
          });
    });
  }, Promise.resolve());
}

function createTournamentBulkGames(games, division, director) {
  return signIn(director)
      .then(function() {
        return moduleHelpers.createDocument(agent,games,'/api/odivisions/' + division + '/ogames', 200);
      }).then(function(res) {
        res.body.length.should.be.exactly(8);
        res.body[0].valid.should.be.exactly(true);
        res.body[1].valid.should.be.exactly(true);
        res.body[2].valid.should.be.exactly(true);
        res.body[3].valid.should.be.exactly(true);
        return res.body[2].ogame.title.should.be.exactly('Game 11');
      });
}


function updateGameRecords(director, game) {
  return signIn(director)
      .then(function() {
        return moduleHelpers.updateDocument(agent, game, '/api/ogames/', 200);
      });

}

function createTournamentPlayer(managers, division) {
  return managers.reduce(function(promise, manager, index) {
    return promise.then(function() {
      return signIn(manager).then(function() {
        return getPlayers({keywords: 'test_team' + (index+1), limit: 20}).then(function (res) {
          var players = res.body.data.map(function (player) {
            return String(player._id);
          });
          return moduleHelpers.createDocument(agent,{oteam: createdTeams[index], players: players},'/api/odivisions/' + division + '/oteams', 201);
        }).then(function(res) {
          tournamentParticipations.push(res.body._id);
        })
      });
    });
  }, Promise.resolve());
}


function completeTournamentGames(games) {
  return games.reduce(function(promise, game, index) {
    return promise.then(function() {
      var refereeId = game.referees[0];
      return moduleHelpers.loadDocument(agent,null,'/api/users/'+refereeId+'/oreferee', 200).then(function(res) {
        return signIn(refereesData[res.body.user.username]);
      }).then(function() {
        return moduleHelpers.createDocument(agent, null, '/api/ogames/' + game._id + '/complete', 200);
      }).then(function(res) {
        return res.body.status.should.be.exactly(gameCons.GAME_COMPLETED);
      });
    });
  }, Promise.resolve());
}

function checkTeamStats(team, expectation) {
  return moduleHelpers.loadDocument(agent,null,'/api/oteams/'+team, 200)
      .then(function(res) {
        res.body.gameCount.should.equal(expectation.gameCount);
        if(expectation.winCount) {
          res.body.winCount.should.equal(expectation.winCount);
        }
        if(expectation.lossCount) {
          res.body.lossCount.should.equal(expectation.lossCount);
        }
        if(expectation.tieCount) {
          res.body.tieCount.should.equal(expectation.tieCount);
        }
        return res.body.goalCount.should.equal(expectation.goalCount);
      });
}

function checkTournamentTeamStats(director, tournamentTeam, expectation) {
  return signIn(director).then(function() {
    return moduleHelpers.loadDocument(agent,null,'/api/otournament-participations/' + tournamentTeam , 200);
  }).then(function(res) {
    res.body.gameCount.should.equal(expectation.gameCount);
    if(expectation.winCount) {
      res.body.winCount.should.equal(expectation.winCount);
    }
    if(expectation.lossCount) {
      res.body.lossCount.should.equal(expectation.lossCount);
    }
    if(expectation.tieCount) {
      res.body.tieCount.should.equal(expectation.tieCount);
    }
    return res.body.goalCount.should.equal(expectation.goalCount);
  });
}

function checkTournamentStats(tournament, expectation) {
  return moduleHelpers.loadDocument(agent,null,'/api/otournaments/'+tournament, 200)
        .then(function(res) {
      res.body.gameCount.should.equal(expectation.gameCount);
      return res.body.goalCount.should.equal(expectation.goalCount);
    });
}

function checkDivisionStats(division, expectation) {
  return moduleHelpers.loadDocument(agent,null,'/api/odivisions/'+division, 200).then(function(res) {
    res.body.gameCount.should.equal(expectation.gameCount);
    return res.body.goalCount.should.equal(expectation.goalCount);
  });
}

function checkTournamentPlayerStats(director, tournament, team, expectation) {
  return signIn(director).then(function() {
    return moduleHelpers.loadDocument(agent,null,'/api/otournaments/' + tournament + '/oteams/'+ team +'/players', 200);
  }).then(function(res) {
    res.body.data[0].gameCount.should.equal(expectation.gameCount);
    res.body.data[0].goalCount.should.equal(expectation.player0.goalCount);
    return res.body.data[1].goalCount.should.equal(expectation.player1.goalCount);
  });
}

function checkPlayerStats(director, tournament, team, expectation) {
  return signIn(director).then(function() {
    return moduleHelpers.loadDocument(agent,null,'/api/oteams/'+team+'/oplayers', 200);
  }).then(function(res) {
    res.body.data[0].gameCount.should.equal(expectation.gameCount);
    res.body.data[0].goalCount.should.equal(expectation.player0.goalCount);
    return res.body.data[1].goalCount.should.equal(expectation.player1.goalCount);
  });
}

function checkSiteStats() {
  return moduleHelpers.loadDocument(agent,null,'/api/statistics', 200).then(function(res) {
    res.body.gameCount.should.equal(16);
    res.body.teamCount.should.equal(6);
    res.body.tournamentCount.should.equal(3);
    res.body.refereeCount.should.equal(4);
    return res.body.playerCount.should.equal(108);
  });
}




/**
 * Globals
 */
process.env.NODE_ENV = 'test';

var agent, app, managers, teams, players, referees, fields, directors, tournaments1, tournaments2,
    games, bulkGames;
describe('Integration Test', function () {

  before(function () {
    this.timeout(100000);
    app = express.initUserApp(mongoose);
    agent = request.agent(app);

    managers = Object.keys(managersData).map(function(key) {
      return managersData[key];
    });

    teams = Object.keys(teamsData).map(function(key) {
      return teamsData[key];
    });

    players = Object.keys(playersData).map(function(key) {
      return playersData[key];
    });

    referees = Object.keys(refereesData).map(function(key) {
      return refereesData[key];
    });

    fields = Object.keys(fieldsData).map(function(key) {
      return fieldsData[key];
    });

    directors = Object.keys(directorsData).map(function(key) {
      return directorsData[key];
    });

    tournaments1 = Object.keys(tournamentsData).map(function(key, index) {
      if(index <= 1) {
        return tournamentsData[key];
      }

    }).filter(function(tournament) {
      return tournament !== undefined;
    });

    tournaments2 = Object.keys(tournamentsData).map(function(key, index) {
      if(index > 1) {
        return tournamentsData[key];
      }
    }).filter(function(tournament) {
      return tournament !== undefined;
    });

    games = Object.keys(gamesData).map(function(key, index) {
      if(index <8) {
        return gamesData[key];
      }
    }).filter(function(game) {
      return game !== undefined;
    });

    bulkGames = Object.keys(gamesData).map(function(key, index) {
      if(index >= 8) {
        return gamesData[key];
      }
    }).filter(function(game) {
      return game !== undefined;
    });

    return Promise.all([User.remove({}), Oteam.remove({}),
      Oplayer.remove({}), Otmember.remove({}),
      Otournament.remove({}), Odivision.remove({}), OtournamentTeam.remove({}),
    Ogame.remove({}), Ofield.remove({}), OtournamentPlayer.remove({}), Oreferee.remove({})]);
  });


  describe('Team, managers, players:', function() {
    describe('Teams:', function() {

      it('should signup managers', function() {
        return signUpManagers(managers);
      });

      it('should signin managers', function() {
        return signInManagers(managers);
      });


      it('should create teams by manager', function () {
        return createTeams(managers);
      });

      it('should read teams by manager', function () {
        return getTeams(createdTeams);
      });

    });


    describe('Players:', function() {

      it('should signup players', function() {
        this.timeout(25000);
        return signUpPlayers(players);
      });

      it('should sign players', function () {
        this.timeout(25000);
        return signInPlayers(players);
      });

      it('should get players documents', function () {
        return getPlayers({limit: 100}).then(function(res) {
          res.body.data.length.should.be.exactly(100);
          return res.body.data[0].user.username.should.be.exactly(players[players.length-1].username);
        });
      });

    });

    describe('Otmembers: dependent on players and teams test:', function() {

      it('players should apply to teams', function() {
        this.timeout(40000);
        return applyToTeams(players, createdTeams);
      });

      it('managers should invite players', function() {
        this.timeout(40000);
        return invitePlayersByManagers(managers, createdTeams);
      });

      it('managers should accept players application', function() {
        this.timeout(40000);
        return acceptApplications(managers);
      });

    });


  });

  describe('Refrees', function() {
    it('should signup referees', function() {
      return signUpRefrees(referees);
    });

  });

  describe('Tournaments and divisions', function() {
    describe('Tournaments', function() {

      it('should signup directors', function() {
        this.timeout(5000);
        return signUpDirectors(directors);
      });

      describe('Fields', function() {
        it('should create fields', function() {
          return createFields(directors[0], fields);
        });
      });

      it('should create tournaments: director101', function() {
        return createTournaments(tournaments1, directors[0]);
      });

      it('should create tournaments: director102', function() {
        return createTournaments(tournaments2, directors[1]);
      });

    });

    describe('Divisions: Dependent on tournaments:', function(){
      describe('Create Division:', function() {
        it('should create RR division', function(){
          divisionData['division_1'].scheduleType = 'RR';
          return createDivision(divisionData['division_1'],director1Tournaments[0], directors[0]);
        });

        it('should create 2RR division', function() {
          divisionData['division_1'].scheduleType = '2RR';
          return createDivision(divisionData['division_2'],director1Tournaments[0], directors[0]);
        });

        it('should create Group Playoff division', function() {
          divisionData['division_1'].scheduleType = 'GP';
          return createDivision(divisionData['division_3'],director2Tournaments[0], directors[1]);
        });

        it('3 divisions should be created manually', function() {
          return should(createdDivisions.length).equal(3);
        });
      });


      describe('Team Invitation', function() {
        it('should invite 2 teams for division1', function() {
          return inviteTeams(createdTeams.slice(0,2), createdDivisions[0], directors[0]);
        });

        it('should invite 2 teams for division2', function() {
          return inviteTeams(createdTeams.slice(2,4), createdDivisions[0], directors[0]);
        });

        describe('Tournament Player', function() {
          it('should allow team manager to add player during application', function() {
            this.timeout(30000);
            return createTournamentPlayer(managers, createdDivisions[0]);
          });

          it('tournament director to accept the application', function() {
            return tournamentAcceptApplications(tournamentParticipations, directors[0]);
          });

          it('tournament director to approve players', function() {
            return approvePlayers(tournamentParticipations, directors[0]);
          });
        });

      });



      describe('Tournament game:', function() {
        it('should allow to create games for tournament for director', function() {
          return createTournamentGames(games,createdDivisions[0], directors[0])
        });

        it('Create Bulk Games', function() {
          return createTournamentBulkGames(bulkGames,createdDivisions[0], directors[0])
        });

        it('1.should update game records', function() {

          var homeTeamPlayers, guestTeamPlayers = [];
          var game1 = createdGames[0];
          delete game1.__v;
          return signIn(managers[0]).then(function() {
            return getPlayers({keywords: 'test_team1', limit: 20});
          }).then(function (res) {
            var players = res.body.data.map(function (player) {
              return String(player.user._id);
            });
            homeTeamPlayers = players;
            return players;
          }).then(function(htPlayers) {
            game1.htPlayers = htPlayers;
            return updateGameRecords(directors[0], game1);
          }).then(function(res) {
            return signIn(managers[1]);
          }).then(function(res) {
            return getPlayers({keywords: 'test_team2', limit: 20});
          }).then(function (res) {
            var players = res.body.data.map(function (player) {
              return String(player.user._id);
            });
            guestTeamPlayers = players;
            return players;
          }).then(function(gtPlayers) {
            game1.gtPlayers = gtPlayers;
            return updateGameRecords(directors[0], game1);
          }).then(function(res) {
            //finally update read, yellow goal records
            _.extend(game1, {
              homeTeamScore: 2,
              guestTeamScore: 0,
              redRecords: [{player: guestTeamPlayers[0], team: 'G'}],
              goalRecords:[{player: homeTeamPlayers[0], team: 'H', time: Date.now()},
                {player: homeTeamPlayers[0], team: 'H', time:Date.now()+ 10000}],
              yellowRecords:[{player: homeTeamPlayers[1], team: 'H'}]
            });

            return updateGameRecords(directors[0], game1);
          });
        });



        it('2.should update game records', function() {
          var game2 = createdGames[1];
          delete game2.__v;
          var homeTeamPlayers, guestTeamPlayers = [];
          return signIn(managers[0]).then(function () {
            return getPlayers({keywords: 'test_team1', limit: 20});
          }).then(function (res) {
            var players = res.body.data.map(function (player) {
              return String(player.user._id);
            });
            homeTeamPlayers = players;
            return players;
          }).then(function (htPlayers) {
            game2.htPlayers = htPlayers;
            return updateGameRecords(directors[0], game2);
          }).then(function (game) {
            return signIn(managers[2]);
          }).then(function (res) {
            return getPlayers({keywords: 'test_team3', limit: 20});
          }).then(function (res) {
            var players = res.body.data.map(function (player) {
              return String(player.user._id);
            });
            guestTeamPlayers = players;
            return players;
          }).then(function (gtPlayers) {
            game2.gtPlayers = gtPlayers;
            return updateGameRecords(directors[0], game2);
          }).then(function (game) {
            //finally update read, yellow goal records
            _.extend(game2, {
              homeTeamScore: 1,
              guestTeamScore: 1,
              redRecords: [{player: guestTeamPlayers[0], team: 'G'},{player: homeTeamPlayers[1], team: 'G'}],
              goalRecords: [{player: homeTeamPlayers[0], team: 'H', time: Date.now()},
                {player: guestTeamPlayers[0], team: 'G', time: Date.now() + 20000}],
              yellowRecords: [{player: guestTeamPlayers[3], team: 'G'}]
            });
            return updateGameRecords(directors[0], game2);
          });

        });


        it('should complete game', function() {
          return completeTournamentGames(createdGames);
        });

      });


    });

    describe('Stats tests: after all tests', function() {
      describe('Game Job Tests', function() {
        before(function(done) {
          this.timeout(2000);

          var gameJob = child_process.spawn('node',['batch-jobs.js','-j','ogames']);
          setTimeout(function(){
            gameJob.kill('SIGINT');
            done();
          },1900);

        });

        it('should update winner team stats', function () {
          return checkTeamStats(createdTeams[0], {gameCount: 5, goalCount: 3, winCount: 1});
        });

        it('should update winner tournament team stats', function () {
          return checkTournamentTeamStats(directors[0], tournamentParticipations[0], {
            gameCount: 5,
            goalCount: 3,
            winCount: 1
          });
        });

        it('should update loser team stats', function () {
          return checkTeamStats(createdTeams[1], {gameCount: 4, goalCount: 0, lossCount: 1});
        });

        it('should update loser tournament team stats', function () {
          return checkTournamentTeamStats(directors[0], tournamentParticipations[1], {
            gameCount: 4,
            goalCount: 0,
            lossCount: 1
          });
        });

        it('should update tie team stats', function () {
          return checkTeamStats(createdTeams[2], {gameCount: 2, goalCount: 1, tieCount: 2});
        });

        it('should update tie tournament team stats', function () {
          return checkTournamentTeamStats(directors[0], tournamentParticipations[2], {
            gameCount: 2,
            goalCount: 1,
            tieCount: 2
          });
        });

        it('should update tournament stats', function () {
          return checkTournamentStats(director1Tournaments[0], {gameCount: 8, goalCount: 4});
        });

        it('should update division stats', function () {
          return checkDivisionStats(createdDivisions[0], {gameCount: 8, goalCount: 4});
        });

        it('should update players stats', function () {
          return checkPlayerStats(directors[0],director1Tournaments[0], createdTeams[0], {gameCount: 2,
            player0: {
              goalCount: 3
            },
            player1: {
              goalCount: 0
            }
          });
        });

        it('should update tournament players stats', function () {
          //first player stat
          return checkTournamentPlayerStats(directors[0],director1Tournaments[0], createdTeams[0], {gameCount: 5,
            player0: {
              goalCount: 3
            },
            player1: {
              goalCount: 0
            }
          });
        });
      });

      describe('Site stats:', function() {
        before(function(done) {
          this.timeout(2000);

          var gameJob = child_process.spawn('node',['batch-jobs.js','-j','statistics']);
          setTimeout(function(){
            gameJob.kill('SIGINT');
            done();
          },1900);

        });
        it('should show update site stats', function() {
          return checkSiteStats();
        });
      });

    });

  });

  after(function() {
    return 'finished';
  });

});