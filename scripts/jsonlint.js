'use strict';

var Promise = require('promise'),
    fs = require('fs');

var jsonFiles = [
    'modules/core/server/languages/en.json',
    'modules/core/server/languages/zh.json',
    'modules/core/client/languages/en.json',
    'modules/core/client/languages/zh.json',
    'public/client-data/promoted-items.json'
];

var fileContents = function(file) {
    return new Promise(function(resolve, reject) {
        fs.readFile(file, function (err, buffer) {
            if (err) return reject(err);
            resolve(buffer.toString());
        });
    });
};

jsonFiles.forEach(function(file) {
     fileContents(file)
         .then(function(contents) {
            try {
                JSON.parse(contents);
            } catch(e) {
                console.error('Error parsing ' + file);
                console.log(e.stack);
            }
         });
});
