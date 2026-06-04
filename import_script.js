'use strict';

/**
 * Module dependencies.
 */
var config = require('./config/config'),
    db = require('./config/lib/mongoose'),
    Promise = require('promise'),
    Papa = require('papaparse'),
    fs = require('fs'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Sorg = mongoose.model('Sorg'),
    Vteam = mongoose.model('Vteam'),
    Volunteer = mongoose.model('Volunteer'),
    Senior = mongoose.model('Senior'),
    Vtmember = mongoose.model('Vtmember'),
    Sorgmember = mongoose.model('Sorgmember');

var execQuery = function(query) {
    return new Promise(function(resolve, reject) {
        query.exec(function(err, result) {
            if (err) return reject(err);
            return resolve(result);
        });
    });
};

var targetManagers = {
    vteam: {
        find: function(id) {
            return execQuery(Vteam.findOne({_id: id}));
        },
        roles: ['user', 'volunteer'],
        defaultRole: 'volunteer',
        invalidRoleMessage: 'user_not_volunteer',
        agentModel: Volunteer,
        createMembership: function(vteam, user, volunteer, addedBy) {
            return execQuery(Vtmember.findOneAndUpdate({vteam: vteam, user: user, volunteer: volunteer}, {status: 'active'}, {upsert: false}))
                .then(function(vtmember) {
                    if (vtmember) return vtmember;

                    vtmember = new Vtmember({vteam: vteam, user: user, volunteer: volunteer, status: 'active', addedBy: addedBy});
                    return new Promise(function(resolve, reject) {
                        vtmember.save(function(err, vtmember) {
                            if (err) return reject(err);
                            resolve(vtmember);
                        });
                    });
                });
        }
    },
    sorg: {
        find: function(id) {
            return execQuery(Sorg.findOne({_id: id}));
        },
        roles: ['user', 'recipient'],
        defaultRole: 'recipient',
        invalidRoleMessage: 'user_not_senior',
        agentModel: Senior,
        createMembership: function(sorg, user, senior, addedBy) {
            return execQuery(Sorgmember.findOneAndUpdate({sorg: sorg, user: user, senior: senior}, {status: 'active'}, {upsert: false}))
                .then(function(sorgmember) {
                    if (sorgmember) return sorgmember;
                    console.log(user);
                    sorgmember = new Sorgmember({sorg: sorg, user: user, senior: senior, status: 'active', name: user.displayName, addedBy: addedBy});
                    return new Promise(function(resolve, reject) {//console.log(sorgmember.toObject());
                        sorgmember.save(function(err, sorgmember) {
                            if (err) return reject(err);
                            resolve(sorgmember);
                        });
                    });
                });
        },
        isAuthorized: function(user, sorg) {
            return sorg._id.equals(user.managedSorgId);
        }
    }
};

var save = function(obj) {
    return new Promise(function(resolve, reject) {
        obj.save(function(err) {//console.log(err);
            if (err) return reject(err);
            resolve(obj);
        });
    });
};

var createUser = function(user) {
    user = new User(user);
    user.email = user.username + '@yigong.org';
    user.provider = 'local';
    user.password = 'Test4321';
    return save(user);
};

var createAgent = function(user, type) {
    return execQuery(targetManagers[type].agentModel.findOne({user: user._id}))
        .then(function(agent){
            if (agent) {
                agent.user = user;
                return agent
            }

            var AgentModel = targetManagers[type].agentModel;
            agent = new AgentModel({user: user});
            return save(agent);
        });
};

var createVolunteer = function(user) {
    return createAgent(user, 'vteam');
};
var createSenior = function(user) {
    return createAgent(user, 'sorg');
};

var parseFile = function(file) {
    var result = Papa.parse(fs.readFileSync(file).toString());
    if (!result.errors.length) return result.data.splice(1);
    console.log(result.errors);
    throw new Error(result.errors[0]);
};

// create sorgs and managers from the 1st sheet
// iterate each row except the header
parseFile('data/sorgs.csv').map(function(row) {
    var user =  {displayName: row[2], lastName: row[11], firstName: row[12], username: row[13], roles: ['user', 'manager'], defaultRole: 'manager'};
    createUser(user).then(function(user) {
        var sorg = new Sorg({name: row[1], description: row[7]});
        sorg.createdBy = user;
        sorg.managers.push(user);
        return Promise.all([save(sorg), user]);
    }).then(function(res) {
        var user = res[1];
        user.managedSorgId = res[0];
        return save(user);
    }).catch(function(err){console.log(err.stack)});
});

// create vteam and captains from the 2nd sheet
// iterate each row except the header
parseFile('data/vteams.csv').forEach(function(row){
    var user =  {displayName: row[1], lastName: row[4], firstName: row[5], username: row[6], roles: ['user', 'captain'], defaultRole: 'captain'};
    createUser(user).then(function(user) {
        var vteam = new Vteam({name: row[0]});
        vteam.createdBy = user;
        vteam.captains.push(user);
        return Promise.all([save(vteam), user]);
    }).then(function(res) {
        var user = res[1];
        user.managedVteamId = res[0];
        return save(user);
    }).catch(function(err){console.log(err.stack)});
});


// create volunteers from the 3rd sheet
// iterate each row except the header
parseFile('data/volunteers.csv').forEach(function(row){
    if (row[2]){
        row[2] = row[2].replace(/^[ ]+|[ ]+$/g,'');
    }
    var user =  {displayName: row[1], phone: row[3], gender: row[2], lastName: row[4], firstName: row[5], username: row[6], roles: ['user', 'volunteer'], defaultRole: 'volunteer'};
    createUser(user).then(function(user) {
        return createVolunteer(user);
    }).catch(function(err){console.log(err.stack)});
});
