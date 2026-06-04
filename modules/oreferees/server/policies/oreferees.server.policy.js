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
 * Invoke referees Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['referee', 'admin', 'operator'],
      allows: [{
          resources: '/api/oreferees',
          permissions: 'post'
        },
        {
          resources: '/api/oreferees/:refereeId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/oreferees/:refereeId',
          permissions: ['get']
        }]
    }]);
};


exports.isGranted = function(req) {
  if (!req.user)
    return false; 
  return req.oreferee && utils.equals(req.oreferee.user, req.user._id);
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.authorization(exports.isGranted)
];
