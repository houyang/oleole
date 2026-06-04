'use strict';

var inputFilter = require('./base')();
inputFilter.addFields([
    'password',
    'email',
    'cellphone',
    'username',
    'defaultRole'
]); 
module.exports = inputFilter;
