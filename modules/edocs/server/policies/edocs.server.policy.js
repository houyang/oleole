'use strict';
var
    path = require('path'),
    utils = require(path.resolve('./modules/core/server/controllers/utils')),
    tournamentPolicy = require(path.resolve('./modules/otournaments/server/policies/otournaments.server.policy')),
    teamPolicy = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy')),
    clubPolicy = require(path.resolve('./modules/oclubs/server/policies/oclubs.server.policy')),
    edocCons = require(path.resolve('./modules/edocs/server/models/edoc.server.constants'));

/**
 * Module dependencies.
 */
var acl = require('acl');

// Using the memory backend
acl = new acl(new acl.memoryBackend());

/**
 * Invoke Edocs Permissions
 */
exports.invokeRolesPolicies = function () {
  acl.allow([
    {
      roles: ['manager', 'director', 'admin', 'operator'],
      allows: [{
          resources: '/api/edocs',
          permissions: 'post'
        },
        {
          resources: '/api/edocs/:edocId',
          permissions: ['put', 'delete']
        }]
    }, 
    {
      roles: ['user'],
      allows: [{
          resources: '/api/edocs/:edocId',
          permissions: ['get']
        }]
    }]);
};

/**
 * Check If Edocs Policy Allows
 * Checks if an edoc can be updated
 */
exports.isAllowed = function (req, res, next) {
  if (!req.edoc) {
    return next();
  }

  if (!req.user) {
    return res.status(401).sendMessage('not_authenticated');
  }
  var publisherType = req.edoc.publisherType;
  switch (publisherType) {
    case edocCons.PUBLISHER_TOURNAMENT:
      if (tournamentPolicy.isGranted(req, req.edoc.tournament)) {
        return next();
      }
      break;
    case edocCons.PUBLISHER_TEAM:
      if (teamPolicy.isGranted(req, req.edoc.team)) {
        return next();
      }
      break;
    case edocCons.PUBLISHER_CLUB:
      if (clubPolicy.isGranted(req, req.edoc.club)) {
        return next();
      }
      break;
    case edocCons.PUBLISHER_SITE:
      if (req.user.isBackendUser() && (req.edoc.status === 'draft' || req.user.isSiteAdmin())) {
        return next();
      }
      break;
    default:
      break;
  }

  return res.status(403).sendMessage('not_authorized');
};
