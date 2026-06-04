var LoginPage = (function () {
    'use strict';
    function LoginPage() {
        this.usernameField = element(by.model('credentials.username'));
        this.passwordField = element(by.model('credentials.password'));
        this.loginButton = element(by.id("signInBtn"));
        this.displayName = element(by.binding('authentication.user.displayName'));
    }

    LoginPage.prototype.visitPage = function () {
        browser.get(browser.baseUrl+'/authentication/signin');
    };
    LoginPage.prototype.fillUsername = function (username) {
        this.usernameField.sendKeys(username);
    };

    LoginPage.prototype.fillPassword = function (password) {
        if (password == null) {
            password = "password";
        }
        this.passwordField.sendKeys(password);
    };

    LoginPage.prototype.login = function () {
        this.loginButton.click();
    };

    LoginPage.prototype.getDisplayName = function () {
        return this.displayName.getText();
    };

    return LoginPage;

})();

module.exports = LoginPage;