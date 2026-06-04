'use strict';

var path = require('path'),
    utils = require(path.resolve('./modules/core/server/controllers/utils')),
    middlewares = require(path.resolve('./modules/core/server/services/middlewares'));

/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke coach Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['coach', 'admin', 'operator'],
      allows: [{
          resources: '/api/coaches',
          permissions: 'post'
        },
        {
          resources: '/api/coaches/:coachId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/coaches/:coachId',
          permissions: ['get']
        }]
    }]);
};
  

exports.isGranted = function(req) {
  if (!req.user)
    return false; 
  return req.coach && req.coach.user &&!req.coach.user._id.equals(req.user._id) ? false : true;
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.authorization(exports.isGranted)
];
