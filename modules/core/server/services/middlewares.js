'use strict';

var mongoose = require('mongoose'),
  ObjectId = mongoose.Types.ObjectId,
  _ = require('lodash'),
  path = require('path'),
  HttpException = require(path.resolve('./modules/core/server/rest/http-exception'));

exports.authentication = function(req, res, next) {
  if (!req.user || !req.user._id) {
    return res.status(401).sendMessage('not_authenticated');
  }

  next();
};

exports.authorization = function(callback, passResponse) {
  passResponse = passResponse || false;
  return function(req, res, next) {

    var handleError = function(err) {
      if (err instanceof HttpException) {
        return err.sendResponse(res);
      }
      res.status(500).sendMessage('internal_server_error');
    };

    var result;

    try {
      result = callback(req, passResponse ? res : undefined);
    } catch (e) {
      return handleError(e);
    }

    var handleBoolean = function(result) {
      if (!result) {
        return res.status(403).sendMessage('forbidden');
      }
      next();
    };

    if (typeof result === 'boolean') {
      handleBoolean(result);
    } else if (typeof result.then === 'function') {
      // Result is a promise
      result.then(function(bool) {
        handleBoolean(bool);
      }, function(err) {
        handleError(err);
      });
    }
  };
};

exports.checkRole = function(role) { 
  return this.authorization(function(req) { 
    return req.user.roles.indexOf(role) > -1;
  });
};

exports.checkDefaultRole = function(role) {
  return this.authorization(function(req) {
    return req.user.defaultRole === role;
  });
};

exports.allowedRoles = function(roles) { 
  return this.authorization(function(req) {
    return _.intersection(req.user.roles, roles).length > 0;
  });
};

exports.validateObjectId = function(field, property) {
  return function(req, res, next, id) {
    if (field) {
      id = req[property || 'params'][field];
    }
    if (!ObjectId.isValid(id)) {
      return res.status(404).sendMessage('not_found');
    }
    next();
  };
};

exports.requiredFields = function(fields, property) {
  property = property || 'body';
  if (property !== 'query' && property !== 'params' && property !== 'body') {
    throw new Error('Invalid param property; can be one of body or query or params');
  }
  return function(req, res, next) {
    var data = req[property];

    for (var i = 0; i < fields.length; i++) {
      if (!data[fields[i]] || (Array.isArray(fields[i]) && !fields[i].length)) {
        return res.status(400).sendMessage('missing_required_field', {field: fields[i]});
      }
    }
    next();
  };
};
