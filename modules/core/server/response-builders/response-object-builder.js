'use strict';

exports.build = function (document, req) {
  return document.toResponseObject(req);
};
