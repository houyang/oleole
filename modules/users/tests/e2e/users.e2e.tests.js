'use strict';

describe('Users E2E Tests:', function() {
    var path = require('path');
    var userData = require(path.resolve('./e2e-tests-data/user-data.json'));
    var Logout = require('./logout');
    /*E2E Test for Login Page*/
    describe('Should Signup', function() {
        var SignupPage = require('./PageObjects/SignupPage.po');
        var page = new SignupPage();
        page.visitPage();
        page.fillUsername(userData.signup.username);
        page.fillPassword(userData.signup.password);
        page.fillVerifyPassword(userData.signup.password);
        //Verification Code should be generated in test mode.
        page.fillVerificationCode(userData.signup.verificationCode);
        page.signUp();

        it('Should signup Successfully', function() {
            page.getDisplayName().then(function (text) {
                expect(text).toEqual(userData.signup.username);
            });
        });


    });

    /*E2E Test for Login Page*/
    describe('Should Login', function() {
        var LoginPage = require('./PageObjects/LoginPage.po');
        var page = new LoginPage();

        beforeEach(function() {
            page.visitPage();
            page.fillUsername(userData.login.username);
            page.fillPassword(userData.login.password);
            page.login();
        });

        it('should have Display Name', function() {
            page.getDisplayName().then(function (text) {
                expect(text).toEqual(userData.login.username);
                Logout.logout();
            });
        });

    });

});
