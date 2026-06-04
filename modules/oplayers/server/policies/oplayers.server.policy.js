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
 * Invoke player Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['player', 'admin', 'operator'],
      allows: [{
          resources: '/api/oplayers',
          permissions: 'post'
        },
        {
          resources: '/api/oplayers/:playerId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/oplayers/:playerId',
          permissions: ['get']
        }]
    }]);
};

exports.isGranted = function(req, oplayer) {
  oplayer = oplayer || req.oplayer;
  if (!oplayer || !req.user)
    return false; 
  return (oplayer && utils.equals(oplayer.user, req.user._id));
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.authorization(exports.isGranted)
];
