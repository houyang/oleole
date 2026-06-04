'use strict';

function ObjectBuilder(options) {
  this.options = options;
}

ObjectBuilder.prototype.build = function (document) {
  return document.toObject(this.options);
};

module.exports = ObjectBuilder;
