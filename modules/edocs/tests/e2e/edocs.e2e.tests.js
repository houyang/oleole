'use strict';
var path = require('path'),
    userData = require(path.resolve('./e2e-tests-data/user-data.json')),
    LoginPage = require(path.resolve('./modules/users/tests/e2e/PageObjects/LoginPage.po')),
    LogoutPage = require(path.resolve('./modules/users/tests/e2e/logout')),
    ListEdocsPage = require('./PageObjects/ListEdocsPage.po'),
    CreateEdocPage = require('./PageObjects/CreateEdocPage.po'),
    ViewEdocPage = require('./PageObjects/ViewEdocPage.po');

var newEdoc = {
    title: "sample title",
    "summary":"summary",
    "content":"content",
    "contentPath":"",
    "imagePath":{"small":"asdf"},
    "type":"doc",
    "source":"asdf",
    "sourceType":"internal",
    "author":"Mark"
};

var updatedEdoc = {
    title: "updated sample title",
    "summary":"updated summary",
    "content":"updated content",
    "contentPath":"",
    "imagePath":{"small":"updated asdf"},
    "type":"news",
    "source":"updated asdf",
    "sourceType":"external",
    "author":"Zuck"
};

/*From test Database*/


describe('Edocs E2E Tests:', function() {

    /*E2E Test for Login Page*/
    xdescribe('Should Create Edoc and View Page', function() {
        beforeEach(function() {
            var page = new LoginPage();
            page.visitPage();
            page.fillUsername(userData.login.username);
            page.fillPassword(userData.login.password);
            page.login();
        });

        it('edocs should be created and redirected to view page', function() {
            var createPage = new CreateEdocPage();
            createPage.visitPage();
            createPage.setTitle(newEdoc.title);
            createPage.setSummary(newEdoc.summary);
            createPage.setContent(newEdoc.content);
            createPage.setContentPath(newEdoc.contentPath);
            createPage.setImgPath(newEdoc.imagePath);
            createPage.setType(newEdoc.type);
            createPage.setSource(newEdoc.source);
            createPage.setSourceType(newEdoc.sourceType);
            createPage.setAuthor(newEdoc.author);
            createPage.clickSubmitBtn();
            
            var viewPage = new ViewEdocPage();
            
            expect(viewPage.getTitle()).toEqual(newEdoc.title);
            expect(viewPage.getSummary()).toEqual(newEdoc.summary);
            expect(viewPage.getContent()).toEqual(newEdoc.content);
            expect(viewPage.getContentPath()).toEqual(newEdoc.contentPath);
            expect(viewPage.getImgPath()).toEqual(newEdoc.imagePath);
            expect(viewPage.getType()).toEqual(newEdoc.type);
            expect(viewPage.getSource()).toEqual(newEdoc.source);
            expect(viewPage.getSourceType()).toEqual(newEdoc.sourceType);
            expect(viewPage.getAuthor()).toEqual(newEdoc.author);
        });

        afterEach(function(){
            LogoutPage.logout();
        });

    });

    /*E2E Test for Login Page*/
    describe('Should Update Edoc and View Updated Page', function() {
        /*beforeEach(function() {
            var page = new LoginPage();
            page.visitPage();
            page.fillUsername(userData.login.username);
            page.fillPassword(userData.login.password);
            page.login();
        });*/
        it('edoc is loaded in the update page and new data is set and redirected to view page', function() {
            var listPage = new ListEdocsPage();
            listPage.visitPage();
            /*visit particular page*/
                           
                listPage.getEdocList().first().element(by.css('.news-int-title')).click();                                
                
                var viewPage = new ViewEdocPage();
                console.log('title');
                viewPage.getTitle().then(function(title){
                    console.log(title);
                });
                //expect(viewPage.getTitle()).toEqual(newEdoc.title);
                expect(viewPage.getSummary()).toEqual(newEdoc.summary);
                //expect(viewPage.getContent()).toEqual(newEdoc.content);
                //expect(viewPage.getContentPath()).toEqual(newEdoc.contentPath);
                // expect(viewPage.getImgPath()).toEqual(newEdoc.imagePath);
                // expect(viewPage.getType()).toEqual(newEdoc.type);
                // expect(viewPage.getSource()).toEqual(newEdoc.source);
                // expect(viewPage.getSourceType()).toEqual(newEdoc.sourceType);
                // expect(viewPage.getAuthor()).toEqual(newEdoc.author);               

                viewPage.clickUpdateBtn();
                /**
                 * element should have values
                 */
                 var updatePage = new CreateEdocPage();

                expect(updatePage.getTitle()).toEqual(newEdoc.title);
                expect(updatePage.getSummary()).toEqual(newEdoc.summary);
                expect(updatePage.getContent()).toEqual(newEdoc.content);
                expect(updatePage.getContentPath()).toEqual(newEdoc.contentPath);
                expect(updatePage.getImgPath()).toEqual(newEdoc.imagePath);
                expect(updatePage.getType()).toEqual(newEdoc.type);
                expect(updatePage.getSource()).toEqual(newEdoc.source);
                expect(updatePage.getSourceType()).toEqual(newEdoc.sourceType);
                expect(updatePage.getAuthor()).toEqual(newEdoc.author);

                /**
                 * Set new data
                 */
                updatePage.setTitle(updatedEdoc.title);
                updatePage.setSummary(updatedEdoc.summary);
                updatePage.setContent(updatedEdoc.content);
                updatePage.setContentPath(updatedEdoc.contentPath);
                updatePage.setImgPath(updatedEdoc.imagePath);
                updatePage.setType(updatedEdoc.type);
                updatePage.setSource(updatedEdoc.source);
                updatePage.setSourceType(updatedEdoc.sourceType);
                updatePage.setAuthor(updatedEdoc.author);
                updatePage.clickSubmitBtn();

                var viewPage = new ViewEdocPage();
                expect(viewPage.getTitle()).toEqual(updatedEdoc.title);
                expect(viewPage.getSummary()).toEqual(updatedEdoc.summary);
                expect(viewPage.getContent()).toEqual(updatedEdoc.content);
                expect(viewPage.getContentPath()).toEqual(updatedEdoc.contentPath);
                expect(viewPage.getImgPath()).toEqual(updatedEdoc.imagePath);
                expect(viewPage.getType()).toEqual(updatedEdoc.type);
                expect(viewPage.getSource()).toEqual(updatedEdoc.source);
                expect(viewPage.getSourceType()).toEqual(updatedEdoc.sourceType);
                expect(viewPage.getAuthor()).toEqual(updatedEdoc.author);


                
            //});

            
        });

        afterEach(function(){
            LogoutPage.logout();
        });

    });

    /*E2E Test for Login Page*/
    xdescribe('List Edocs', function() {

        it('should have edocs lists', function() {
            var listPage = new ListEdocsPage();
            listPage.visitPage();
            expect(listPage.getEdocCount()).toBeGreaterThan(0);
        });

    });

});

