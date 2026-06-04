exports.logout = function() {
    browser.get(browser.baseUrl + '/api/auth/signout');
};
