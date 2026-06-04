'use strict';

var builders = {},
  defaultBuilder;

// to avoid infinite recursion during module resolution
var getDefaultBuilder = function() {
  if (!defaultBuilder) {
    var RecursiveBuilder = require('./recursive-builder');
    defaultBuilder = new RecursiveBuilder(function(document, req) {
      if (typeof document.toResponseObject === 'function') {
        return document.toResponseObject(req);
      }
      return document.toObject();
    });
  }
  return defaultBuilder;
};

exports.set = function(modelName, builder) {
  builders[modelName] = builder;
};

exports.get = function(modelName) {
  var builder;
  if (builders[modelName]) {
    builder = builders[modelName];
  } else {
    builder = getDefaultBuilder();
  }

  return builder;
};
