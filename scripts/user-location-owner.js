'use strict';

var db = require('../config/lib/mongoose'),
    Promise = require('promise'),
    mongoose = require('mongoose'),
    User = mongoose.model('User'),
    Location = mongoose.model('Location');

return Promise.resolve(User.find({}).populate('address').exec())
    .then(function(users) {
        return Promise.all(users.map(function(user) {
            if (user.address) {
                user.address.owner = 'user';
            } else {
                user.address = new Location({country: 'CHN', owner: 'user'});
            }
            return user.address.save().then(function() {
                return user.save();
            });
        }));
    }).then(function() {
        process.exit();
    }).catch(function(err) {
        console.error(err.stack);
    });