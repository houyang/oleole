'use strict';

var builders = require('./builders'),
  Promise = require('promise');

function RecursiveBuilder(builder) {
  this.builder = builder;
}

var build = function(builder, document, req) {
  if (builder.build) {
    return builder.build(document, req);
  }

  return builder(document, req);
};

RecursiveBuilder.prototype.build = function (document, req) {
  var recursiveBuild = function(response) {
    Object.keys(response).forEach(function(path) {
      if (!document[path] || document[path].constructor.name !== 'model') return;
      if (document.schema.pathType(path) === 'nested') return;
      //@TODO check if this is promise as well
      response[path] = build(builders.get(document[path].constructor.modelName), document[path], req);
    });
    return response;
  };

  var result = build(this.builder, document, req);
  if (typeof result.then !== 'function') {
    return recursiveBuild(result);
  }

  return result.then(function(response) {
    return recursiveBuild(response);
  });
};

module.exports = RecursiveBuilder;
