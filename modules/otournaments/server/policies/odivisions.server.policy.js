'use strict'; 
 
var mongoose = require('mongoose'),
  path = require('path'),
  tournamentPolicy = require('./otournaments.server.policy'),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares'));


/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke division Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['director', 'manager','admin', 'operator'],
      allows: [{
          resources: '/api/odivisions',
          permissions: 'post'
        } ]
    },    
    {
      roles: ['director', 'manager', 'admin', 'operator'],
      allows: [ 
        {
          resources: '/api/odivisions/:divisionId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/odivisions/:divisionId',
          permissions: ['get']
        }]
    }]);
};
exports.isAllowed = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_DIRECTOR),
  middlewares.authorization(function(req) {
    return tournamentPolicy.isGranted(req);
  })
];
