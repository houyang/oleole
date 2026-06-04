var SignupPage = (function () {
    'use strict';
    function SignupPage() {
        this.usernameField = element(by.model('credentials.username'));
        this.passwordField = element(by.model('credentials.password'));
        this.verifyPasswordField = element(by.model('credentials.verifyPassword'));
        this.verificationCode = element(by.model('credentials.verificationCode'));
        this.signupButton = element(by.id('signUpBtn'));
        this.regenerateBtn = element(by.id('regenerateBtn'))
        this.displayName = element(by.binding('authentication.user.displayName'));
    }

    SignupPage.prototype.visitPage = function () {
        /*
        *Set test query to true so that static captcha is generated for testing purpose
        */
        browser.get(browser.baseUrl+'/authentication/signup?test=true');
    };

    SignupPage.prototype.fillUsername = function (username) {
        this.usernameField.sendKeys(username);
    };

    SignupPage.prototype.fillPassword = function (password) {
        if (password == null) {
            password = "12345678";
        }
        this.passwordField.sendKeys(password);
    };

    SignupPage.prototype.fillVerifyPassword = function (verifyPassword) {
        if (verifyPassword == null) {
            verifyPassword = "12345678";
        }
        this.verifyPasswordField.sendKeys(verifyPassword);
    };

    SignupPage.prototype.fillVerificationCode = function (code) {
        this.verificationCode.sendKeys(code);
    };

    SignupPage.prototype.signUp = function () {
        this.signupButton.click();
    };

    //This should not change the verification code in test mode.
    SignupPage.prototype.regenerateVerification = function() {
        this.regenerateBtn.click();
    }

    SignupPage.prototype.getDisplayName = function () {
        return this.displayName.getText();
    };

    return SignupPage;

})();

module.exports = SignupPage;