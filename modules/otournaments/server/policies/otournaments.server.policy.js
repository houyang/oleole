'use strict';

var ObjectId = require('mongoose').Types.ObjectId,
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares'));


/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke tournament Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['director', 'admin', 'operator'],
      allows: [{
          resources: '/api/otournaments',
          permissions: 'post'
        },
        {
          resources: '/api/otournaments/:tournamentId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/otournaments/:tournamentId',
          permissions: ['get']
        }]
    }]);
};

exports.isGranted = function(req, otournament) {
 
  otournament = otournament || req.otournament; 
  if (!otournament || !req.user)
    return false;  
  if (otournament.createdBy && utils.equals(req.user._id, otournament.createdBy))
    return true;
  if (otournament.directors ){
    return utils.isUserInList(req.user._id, otournament.directors);
  }
  return false;
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_DIRECTOR),
  middlewares.authorization(function(req) {
    return exports.isGranted(req);
  })
];
