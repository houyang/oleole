'use strict';

var ObjectId = require('mongoose').Types.ObjectId,
  path = require('path'),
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
 * Invoke team Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['manager','director', 'admin', 'operator'],
      allows: [{
          resources: '/api/sponsors',
          permissions: 'post'
        },
        {
          resources: '/api/sponsors/:sponsorId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/sponsors/:sponsorId',
          permissions: ['get']
        }]
    }]);
};

exports.isGranted = function(req, sponsor) {
  sponsor = sponsor || req.sponsor;
   
  if (!sponsor || !req.user)
    return false; 
  if (utils.equals(sponsor.createdBy, req.user._id)) return true;
   
  sponsor.owners.forEach(function(owner) {
    if (utils.equals(owner, req.user._id)) return true;
  });

  return false;
};

var _hasRequiredRole = function(req) {   
  if (!req.user)
    return false;
  var roles = req.user.roles;  
  var hasRole = (roles.indexOf(userCons.ROLE_DIRECTOR) >= 0)|| 
      (roles.indexOf(userCons.ROLE_COACH) >= 0) ||
      (roles.indexOf(userCons.ROLE_MANAGER) >= 0);  
  return hasRole;
}; 


exports.hasRequiredRole = function(req) {
  return _hasRequiredRole(req);
};
exports.isSearchAllowed = [
  middlewares.authentication,
  middlewares.authorization(function(req) {
    return exports.hasRequiredRole(req);
  })
];

exports.isCreateAllowed = [
  middlewares.authentication,
  middlewares.authorization(function(req) {
    return exports.hasRequiredRole(req);
  })
];

exports.isUpdateAllowed = [
  middlewares.authentication,
  middlewares.authorization(function(req) {
    return _hasRequiredRole(req) && exports.isGranted(req);
  })
];

exports.isDeleteAllowed = [
  middlewares.authentication,
  middlewares.authorization(function(req) {
    return _hasRequiredRole(req) && exports.isGranted(req);
  })
];
