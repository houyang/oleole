'use strict';

var mongoose = require('mongoose'),
    ObjectId = mongoose.Types.ObjectId;

exports.validateObjectId = function (id) {
  return ObjectId.isValid(id);
};

exports.isAuthenticated = function (req) {
  return req.user && req.user._id;
};

/**
 * Checks if two models/objectIds represent the same document
 *
 * @param var1
 * @param var2
 * @returns {*}
 */
exports.equals = function (var1, var2) {
  if (!var1 || !var2)
    return false;
  if (var1.constructor.name === 'model')
    var1 = var1._id;
  if (var2.constructor.name === 'model')
    var2 = var2._id;
  //_id can not be 0 or false
  if (var1._id)
    var1 = var1._id;
  if (var2._id)
    var2 = var2._id;
  return String(var1) === String(var2);
};


exports.isUserInList = function (user, users) {
  if (!user || !users)
    return false;
  return users.some(function (targetUser) {
    return exports.equals(user, targetUser);
  });
};

/**
 * Checks if error is JS core RuntimeError
 */
exports.isCoreError = function (error) {
  return error instanceof EvalError ||
      error instanceof RangeError ||
      error instanceof ReferenceError ||
      error instanceof SyntaxError ||
      error instanceof TypeError ||
      error instanceof URIError;
};
