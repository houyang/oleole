'use strict';

var errorCodes = [];

var find = function(predicate) {
  if (typeof predicate !== 'function') {
    throw new TypeError('predicate must be a function');
  }

  var value;

  for (var i = 0; i < errorCodes.length; i++) {
    value = errorCodes[i];
    if (predicate(value, i)) {
      return value;
    }
  }
  return undefined;
};

exports.registerCode = function(code, meaning) {
  var ob = find(function(ob) {
    return ob.code === code;
  });
  if (ob) throw 'Code already exists. Register a new code';

  errorCodes.push({code: code, meaning: meaning});
};

exports.getCode = function(meaning) {
  var ob = find(function(ob) {
    return ob.meaning === meaning;
  });
  if (ob) return ob.code;
};

