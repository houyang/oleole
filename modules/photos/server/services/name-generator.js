'use strict';

module.exports = {
  user: function(user) {
    return user.username;
  },
  default: function(document) {
    return document._id;
  },
  generate: function(type, document, size, extension) {
    var name = this[type] ? this[type](document) : this.default(document);
    return name + (size ? '_' + size: '') + extension;
  }
};
