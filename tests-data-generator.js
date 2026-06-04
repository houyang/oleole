'use strict';

console.log('Generating players');
var async = require('async'),
    path = require('path'),
    fs = require('fs');


function createPlayers() {
    var players = {};

    for(var i = 1; i <= 6; i++) {
        for(var j = 1; j <= 18; j++) {
            var player = {
                displayName: 'Test player',
                defaultRole: 'player',
                roles:['user'],
                email: 'player@gmail.com',
                username: 'player',
                password: '12345678',
                verificationCode: 1234,
                language: 'en'
            };
            player.displayName += j+"_test_team"+i;
            player.email = "player" + j+"_test_team"+i + "@gmail.com";
            player.username += j+"_test_team"+i;
            players[player.username] = player;
        }
    }
    return players;
}


function createTeams() {
    var teams = {};

    for(var i = 1; i <= 6; i++) {
            var team = {
                code: 'test_team'+i,
                shortName: 'tt'+i,
                name: 'Test Team'+i
            };

            teams[team.code] = team;
    }
    return teams;
}

function createTournaments() {
    var tournaments = {};
    for(var i= 1; i<=3; i++) {
        var tournament = {
            title: 'Tournament'+i,
            code: 'tournament_'+i
        };
        tournaments[tournament.code] = tournament;
    }
    return tournaments;

}


function createDivisions() {
    var divisions = {};
    for(var i= 1; i<=5; i++) {
        var division = {
            title: 'Division'+i,
            code: 'division_'+i
        };
        divisions[division.code] = division;
    }
    return divisions;
}


function createGames() {
    var games = {};
    for(var i= 1; i<=16; i++) {
        var game = {
            title: 'Game '+i,
            code: 'game'+i
        };
        games[game.code] = game;
    }
    return games;
}

function createFields() {
    var fields = {};
    for(var i= 1; i<=4; i++) {
        var field = {
            name: 'Field '+i,
            code: 'field'+i
        };
        fields[field.code] = field;
    }
    return fields;
}



async.parallel([
    function(cb) {
        fs.writeFile(path.resolve('./data/tests/players.json'), JSON.stringify(createPlayers(), null, 4), function (err) {
            if (err) return cb(err);
            cb();
        });
    },
    function(cb) {
        fs.writeFile(path.resolve('./data/tests/teams.json'), JSON.stringify(createTeams(), null, 4), function (err) {
            if (err) return cb(err);
            cb();
        });
    },
    function(cb) {
        fs.writeFile(path.resolve('./data/tests/tournaments.json'), JSON.stringify(createTournaments(), null, 4), function (err) {
            if (err) return cb(err);
            cb();
        });
    },
    function(cb) {
        fs.writeFile(path.resolve('./data/tests/divisions.json'), JSON.stringify(createDivisions(), null, 4), function (err) {
            if (err) return cb(err);
            cb();
        });
    },
    function(cb) {
        fs.writeFile(path.resolve('./data/tests/games.json'), JSON.stringify(createGames(), null, 4), function (err) {
            if (err) return cb(err);
            cb();
        });
    }
    ,
    function(cb) {
        fs.writeFile(path.resolve('./data/tests/fields.json'), JSON.stringify(createFields(), null, 4), function (err) {
            if (err) return cb(err);
            cb();
        });
    }
], function(err) {
    if(err) console.log(err);
    console.log('done generating test data');
});
