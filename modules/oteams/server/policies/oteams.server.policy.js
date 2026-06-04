'use strict';

var ObjectId = require('mongoose').Types.ObjectId,
  path = require('path'),
  Promise = require('promise'),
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
 * Invoke team Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['manager', 'admin', 'operator'],
      allows: [{
          resources: '/api/oteams',
          permissions: 'post'
        },
        {
          resources: '/api/oteams/:teamId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/oteams/:teamId',
          permissions: ['get']
        }]
    }]);
};

 

exports.isGranted = function(req, oteam) {
  oteam = oteam || req.oteam;
  if (!oteam || !req.user)
    return false; 
  if (oteam.createdBy && utils.equals(oteam.createdBy, req.user._id)) return true;

  //to review on this latter
  if (oteam.headCoach && utils.equals(oteam.headCoach, req.user._id)) return true;
  
  return utils.isUserInList(req.user._id, oteam.managers);
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_MANAGER),
  middlewares.authorization(function(req) {
    return exports.isGranted(req);
  })
];
