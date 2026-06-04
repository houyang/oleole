'use strict';

var Promise = require('promise'),
  path = require('path'),
  errorCodeManager = require(path.resolve('./modules/core/server/services/error-code-manager'));

exports.hasDependents = function(queries) {

  var DependentsExistsException = function(model, count) {
    this.model = model;
    this.count = count;
  };

  var Result = function(hasDependents, model, count) {
    this.hasDependents = hasDependents;
    this.model = model;
    this.count = count;
  };

  Result.prototype.renderErrorResponse = function(res) {
    return res.status(400).send({
      message: res.req.translate('dependents_exist'),
      errorCode: errorCodeManager.getCode('DEPENDENTS_EXIST'),
      errorMeta: {
        model: this.model.modelName,
        count: this.count
      }
    });
  };

  return Promise.all(queries.map(function(query) {
    return query.exec()
      .then(function(count) {
        // if dependents exists
        // we immediately reject the promise
        // because we don't need to wait for other promises
        if (count > 0) {
          // this property is not documented in API
          // and could change in next version
          var model = query.model;
          return Promise.reject(new DependentsExistsException(model, count));
        }
      });
  })).then(function() {
    // no rejection, that means no dependents exists
    return new Result(false);
  }, function(err) {
    // if dependents exists
    // we need to return false(boolean value)
    if (err instanceof DependentsExistsException) {
      return new Result(true, err.model, err.count);
    }

    return Promise.reject(err);
  });
};
