var HomePage = (function () {
    'use strict';
    function HomePage() {
        /*
        * Site Data Bindings
        * */
        this.hours = element(by.binding('siteData.hours'));
        this.aids = element(by.binding('siteData.aids'));
        this.donation = element(by.binding('siteData.aids'));
        this.services = element(by.binding('siteData.aids'));
        this.seniors = element(by.binding('siteData.aids'));
        this.volunteers = element(by.binding('siteData.aids'));
        this.sorgs = element(by.binding('siteData.aids'));
        this.vteams = element(by.binding('siteData.aids'));

        /*
        *   Four panels Buttons
        * */
        this.findVolBtn = element(by.id('findVolBtn'));
        this.findSenBtn = element(by.id('findSenBtn'));
        this.setupOrgBtn = element(by.id('setupOrgBtn'));
        this.createTeamBtn = element(by.id('createTeamBtn'));
     }

    HomePage.prototype.visitPage = function () {
        browser.get(browser.baseUrl);
    };


    HomePage.prototype.getHours = function () {
        this.hours.getText();
    };

    HomePage.prototype.getAids = function () {
        this.aids.getText();
    };

    HomePage.prototype.getDonation = function () {
        this.donation.getText();
    };

    HomePage.prototype.getServices = function () {
        this.services.getText();
    };

    HomePage.prototype.getSeniors = function () {
        this.seniors.getText();
    };

    HomePage.prototype.getVolunteers = function () {
        this.volunteers.getText();
    };

    HomePage.prototype.getSOrgs = function () {
        this.sorgs.getText();
    };

    HomePage.prototype.getVTeams = function () {
        this.vteams.getText();
    };

    HomePage.prototype.findVolunteers = function () {
        this.findVolBtn.click();
    };

    HomePage.prototype.findSeniors = function () {
        this.findSenBtn.click();
    };


    HomePage.prototype.setupOrg = function () {
        this.setupOrgBtn.click();
    };
    HomePage.prototype.createTeam = function () {
        this.createTeamBtn.click();
    };
    return HomePage;

})();

module.exports = HomePage;