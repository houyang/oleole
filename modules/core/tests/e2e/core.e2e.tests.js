'use strict';

describe('Home Page E2E Tests:', function() {
    var path = require('path');
    var homeData = require(path.resolve('./e2e-tests-data/homepage-data.json'));
    var Logout = require('./logout');

    describe('Home Page Statistics', function() {
        var HomePage = require('./PageObjects/HomePage.po');
        var page = new HomePage();
        page.visitPage();

        it('Should have service hours', function() {
            page.getHours().then(function (hours) {
                expect(hours).toEqual(homeData.hours);
                //expect(text).toEqual(userData.signup.username);
            });
        });

    });


});
