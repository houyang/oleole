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
 * Invoke club Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['manager', 'director', 'admin', 'operator'],
      allows: [{
          resources: '/api/oclubs',
          permissions: 'post'
        },
        {
          resources: '/api/oclubs/:clubId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/oclubs/:clubId',
          permissions: ['get']
        }]
    }]);
};
 

exports.isGranted = function(req, oclub) {
  oclub = oclub || req.oclub;

  if (!oclub || !req.user)
    return false;
  
  if (utils.equals(oclub.createdBy, req.user._id)) return true;

  return utils.isUserInList(req.user._id, oclub.managers);
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_MANAGER),
  middlewares.authorization(function(req) {
    return exports.isGranted(req);
  })
];
