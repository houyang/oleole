'use strict';

var path = require('path'),
    fields = [
        'firstName',
        'lastName',
        'displayName',
        'birthday',
        'gender',
        'occupation',
        'company',
        'idType',
        'idLast',
        'height',
        'weight',
        'position',
        'education',
        'phoneNumber',
        'language',
        'allNotification',
        'cellphone'
    ];

module.exports = function() {
  return require(path.resolve('./modules/core/server/inputfilter/whitelist'))(fields);
};
