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
};


exports.isGranted = function(req, otmember) {
  otmember = otmember || req.otmember;
  if (!otmember || !req.user)
      return false; 
  if (otmember.addedBy && utils.equals(otmember.addedBy, req.user._id)) return Promise.resolve(true);
  if (!otmember.team)
    return false;
  //to review on this latter
  if (otmember.team && utils.equals(otmember.team.headCoach, req.user._id)) return Promise.resolve(true);
  
  return Promise.resolve(utils.isUserInList(req.user._id, otmember.team.managers));
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_MANAGER),
  middlewares.authorization(function(req) {
    return exports.isGranted(req);
  })
];
