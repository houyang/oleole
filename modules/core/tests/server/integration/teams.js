'use strict';
var should = require('should'),
    request = require('supertest'),
    path = require('path'),
    _ = require('lodash'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Oplayer = mongoose.model('Oplayer'),
    Oteam = mongoose.model('Oteam'),
    Ogame = mongoose.model('Ogame'),
    Otmember = mongoose.model('Otmember'),
    Otournament = mongoose.model('Otournament'),
    Odivision = mongoose.model('Odivision'),
    OtournamentTeam = mongoose.model('OtournamentTeam'),
    Promise = require('promise'),
    moduleHelpers = require('./helper'),
    helper = require(path.resolve('./modules/core/tests/server/helper'));

/**
 * Create a team
 * @param agent
 * @param credentials
 * @param api
 * @param expectedStatus
 * @returns {*}
 */
exports.createTeam = function(agent, document, credentials, api, expectedStatus) {
  return helper.signIn(agent, credentials)
        .then(function () {
          return moduleHelpers.createDocument(agent, document, api,expectedStatus)
        });
};