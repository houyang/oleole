'use strict';

var builders = require('./builders');

module.exports.build = function (document, req) {
  if (document.constructor.name !== 'model') {
    throw new Error('object must be mongoose object to build response');
  }

  var builder = builders.get(document.constructor.modelName);
  if (builder.build) {
    return builder.build(document, req);
  }
  return builder(document, req);
};
