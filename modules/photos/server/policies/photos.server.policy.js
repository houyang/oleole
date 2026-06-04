'use strict';

/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke Reviews Permissions
 */
exports.invokeRolesPolicies = function() {
  acl.allow([{
    roles: ['admin'],
    allows: [{
      resources: '/api/photos',
      permissions: 'post'
    },
		{
  resources: '/api/photos/upload',
  permissions: ['post']
		},
		{
  resources: '/api/photos/:photoId',
  permissions: 'post'
		}]
  }, {
    roles: ['operator'],
    allows: [{
      resources: '/api/photos',
      permissions: 'post'
    },
		{
  resources: '/api/photos/upload',
  permissions: ['get', 'post']
		},
		{
  resources: '/api/photos/:photoId',
  permissions: '*'
		}]
  },{
    roles: ['user'],
    allows: [{
      resources: '/api/photos/upload',
      permissions: ['post']
    }]
  }]);
};

/**
 * Check If Photo Policy Allows
 */
exports.isAllowed = function(req, res, next) {
  var roles = (req.user) ? req.user.roles : ['guest'];

  // Check for user roles
  acl.areAnyRolesAllowed(roles, req.route.path, req.method.toLowerCase(), function(err, isAllowed) {
    if (err) {
      // An authorization error occurred.
      return res.status(500).sendMessage('internal_server_error');
    } else {
      if (isAllowed) {
        // Access granted! Invoke next middleware
        return next();
      } else {
        return res.status(403).sendMessage('forbidden');
      }
    }
  });
};
