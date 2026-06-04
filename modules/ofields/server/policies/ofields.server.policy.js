'use strict';

var ObjectId = require('mongoose').Types.ObjectId,
  path = require('path'),
  Promise = require('promise'),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares'));

exports.invokeRolesPolicies = function() {

};
 
exports.isGranted = function(req, ofield) {
  ofield = ofield || req.ofield;
  if (!ofield || !req.user)
    return false; 

  if (ofield.createdBy && utils.equals(ofield.createdBy, req.user._id)) return true;

  return ofield.owner && utils.equals(ofield.owner, req.user._id);
};

exports.isAllowed = [
  middlewares.authentication,
  middlewares.checkRole(userCons.ROLE_USER),
  middlewares.authorization(function(req) {
    return exports.isGranted(req);
  })
];
