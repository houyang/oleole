'use strict';

var path = require('path'),
    HttpException = require(path.resolve('./modules/core/server/rest/http-exception')),
    logger = require(path.resolve('./config/lib/bunyan-logger'));

/**
 * Get unique error field name
 */
var getUniqueErrorMessage = function(err) {
  var output;

  try {
    var fieldName = err.err.substring(err.err.lastIndexOf('.$') + 2, err.err.lastIndexOf('_1'));
    output = fieldName.charAt(0).toUpperCase() + fieldName.slice(1) + ' already exist';

  } catch (ex) {
    output = 'Unique field already exist';
  }

  return output;
};

/**
 * Get the error message from error object
 */
exports.getErrorMessage = function(err) {
  var message = '';
  if (!err)
      return message;

  if (err.code) {
    switch (err.code) {
      case 11000:
      case 11001:
        message = getUniqueErrorMessage(err);
        break;
      default:
        message = 'Something went wrong';
    }
  } else if (err.errors) {
    for (var errName in err.errors) {
      if (err.errors[errName] && err.errors[errName].message) message = err.errors[errName].message;
    }
  } else if (err.message) {
    message = err.message;
  }

  return message;
};

/**
 * Get an object(key-value pairs) of errors from error object
 */
exports.getErrors = function(err) {

  if (!err.errors) return {};

  var messages = {};

  for (var field in err.errors) {
    if (err.errors[field] && err.errors[field].message) messages[field] = err.errors[field].message;
  }

  return messages;
};

/**
 * Get an array of error messages from error object
 */
exports.getErrorMessages = function(err) {
  var messages = [];

  if (err.code) {
    messages.push(this.getErrorMessage(err));
  } else if (err.errors) {
    for (var errName in err.errors) {
      if (err.errors[errName] && err.errors[errName].message) messages.push(err.errors[errName].message);
    }
  } else if (err.message) {
    messages.push(err.message);
  }

  return messages;
};

/**
 *
 * @param err
 * @param req
 * @param res
 * @param next
 * @returns {*}
 */
exports.apiErrors = function(err, req, res, next) {
  // If the error object doesn't exists
  if (!err) return next();

  if (err instanceof HttpException) {
    return err.sendResponse(res);
  }

  if (err.name === 'ValidationError') {
    return res.status(400).sendValidationMessage(err);
  }

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(404).sendMessage('not_found');
  }

  // Log it
  if (process.env.NODE_ENV === 'production') {
    logger.error(err);
  }

  console.error(err);
  console.error(err.stack);
  res.status(500).sendMessage('internal_server_error');
};

exports.redirectToServerError = function(err, req, res, next) {
  // If the error object doesn't exists
  if (!err) return next();

  // Log it
  if (process.env.NODE_ENV === 'production') {
    logger.error(err);
  }

  console.error(err.stack);
  // Redirect to error page
  res.redirect('/server-error');
};

exports.noApiMiddlewareResponded = function(req, res) {
  return res.status(404).sendMessage('not_found');
};

exports.noMiddlewareResponded = function(req, res) {
  // Redirect to not found page
  res.redirect('/not-found');
};
