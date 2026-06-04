'use strict';

var config = require('../../../../config/config');

var checkReserveList = function(value, reservelist) {
  if (!reservelist || !value)
          return false;
  value = value.trim();
  if (value.length === 0)
  return false;
  var len = reservelist.length;
  for (var i = 0; i < len; i++) {
    if (reservelist[i] === value) {
      return true;
    }
  }
  return false;
};

var checkBlackList = function(value, blacklist) {
  if (!blacklist || !value)
        return false;
  value = value.trim();
  if (value.length === 0)
        return false;

  var len = blacklist.length;
  for (var i = 0; i < len; i++) {
    if (value.search(blacklist[i]) > 0) {
      console.log('matched black term ' + blacklist[i]);
      return blacklist[i];
    }
  }
  return false;

};

exports.checklistValidator = function(data, options, cb) {

  console.log('chekcList');
  var blackTerms = '',
            i = 0,
            len = options.reserveCheckFields.length;

  //Check reserve list
  if (options.reserveCheckFields && options.reserveCheckFields.length > 0) {
    for (i = 0; i < len; i++) {
      if (checkReserveList(data[options.reserveCheckFields[i]], config.reservelist)) {
        return cb(new Error('reserve_list_term'), options.reserveCheckFields[i]);
      }
    }
  }

  //Check black list
  var v = '';

  len = options.blackCheckFields.length;
  if (options.blackCheckFields && options.blackCheckFields.length > 0) {
    for (i = 0; i < len; i++) {
      v = v + ' , ' + data[options.blackCheckFields[i]];
    }
  }

  var ret = checkBlackList(v, config.blacklist);
  if (ret)
      return cb(new Error('black_list_term'), ret);

  return cb(null, null);
};
