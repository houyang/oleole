'use strict';

/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke Verifications Permissions
 */
exports.invokeRolesPolicies = function() {
  acl.allow([{
    roles: ['admin'],
    allows: [{
      resources: '/api/verifications',
      permissions: '*'
    }, {
      resources: '/api/verifications/:verificationId',
      permissions: '*'
    }]
  }, {
    roles: ['user'],
    allows: [{
      resources: '/api/verifications',
      permissions: ['get', 'post']
    }, {
      resources: '/api/verifications/:verificationId',
      permissions: ['get']
    }]
  }, {
    roles: ['guest'],
    allows: [{
      resources: '/api/verifications',
      permissions: ['get']
    }, {
      resources: '/api/verifications/:verificationId',
      permissions: ['get']
    }]
  }]);
};

/**
 * Check If Verifications Policy Allows
 */
exports.isAllowed = function(req, res, next) {
  var roles = (req.user) ? req.user.roles : ['guest'];

  // If an verification is being processed and the current user created it then allow any manipulation
  if (req.verification && req.user && req.verification.user.id === req.user.id) {
    return next();
  }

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
