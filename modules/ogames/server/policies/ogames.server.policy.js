'use strict';

var path = require('path'),
  mongoose = require('mongoose'),
  Oteam = mongoose.model('Oteam'),
  Promise = require('promise'),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  gameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants')),
  teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy')),
  tournamentPolicy = require(path.resolve('./modules/otournaments/server/policies/otournaments.server.policy'));


/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke game Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['manager', 'directory', 'admin', 'operator'],
      allows: [{
        resources: '/api/ogames',
        permissions: 'post'
      },
        {
          resources: '/api/ogames/:gameId',
          permissions: ['put', 'delete']
        }]
    },
    {
      roles: ['user'],
      allows: [{
        resources: '/api/ogames/:gameId',
        permissions: ['get']
      }]
    }]);
};
/**
 * ogame should have the home team and guest team loaded already
 * 
 * @param {type} req
 * @param {type} ogame
 * @returns {Boolean}
 */
exports.isGranted = function(req, ogame) { 
  ogame = ogame || req.ogame;
  if (!ogame || !req.user)
    return false; 
  if (utils.equals(req.user._id, ogame.owner)) { 
    return true;
  }

  var refereeAllowed = ogame.referees.some(function(refereeUser) {
    return utils.equals(refereeUser, req.user._id);
  });

  if (refereeAllowed) {
    return true;
  } 
  if (ogame.gameType === gameCons.TYPE_TOURNAMENT) {
    if (ogame.tournament){ 
      return (tournamentPolicy.isGranted(req, ogame.tournament));
    }
  } 
  var oteam;
  if (ogame.homeTeam && ogame.homeTeam.constructor.name === 'model'){
    oteam = ogame.homeTeam;
    if (oteam && teamPolicy.isGranted(req, oteam)) { 
      return true;
    }
  }

  if (ogame.guestTeam && ogame.guestTeam.constructor.name === 'model'){
    oteam = ogame.guestTeam;
    if ( oteam && teamPolicy.isGranted(req, oteam)){ 
      return true;
    } 
  }
  return false;
  
  

};


exports.isAllowed = [
  middlewares.authentication,
  middlewares.allowedRoles([userCons.ROLE_DIRECTOR, userCons.ROLE_MANAGER, userCons.ROLE_REFEREE]),
  middlewares.authorization(exports.isGranted)
];
