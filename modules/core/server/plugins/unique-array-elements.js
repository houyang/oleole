'use strict';

module.exports = function(schema, options) {
  if (!options.field) {
    throw 'Missing "field" option';
  }
  schema.pre('save', function(next) {
    var _this = this;

    if (_this[options.field]) {
      _this[options.field] = _this[options.field].filter(function(element, i) {
        return !_this[options.field].slice(0, i).some(function (targetElement, targetIndex) {
          if (i === targetIndex) return false;
          return element.equals(targetElement);
        });
      });
    }

    next();
  });
};
