'use strict'; 
/**
@Constructor
*Name: ViewEdoc
*/

function ViewEdocPage () { 
	this.title = element(by.binding('edoc.title')); 
	this.summary = element(by.binding('edoc.summary')); 
	this.content = element(by.binding('edoc.content')); 
	this.contentPath = element(by.binding('edoc.contentPath')); 
	this.imgPath = element(by.binding('edoc.imagePath'));
	this.type = element(by.binding('edoc.type')); 
	this.source = element(by.binding('edoc.source')); 
	this.sourceType = element(by.binding('edoc.sourceType')); 
	this.author = element(by.binding('edoc.author')); 
	this.updateBtn = element(by.css('.btn-success')); 
}; 

/**
*Visit Page 
*/ 
ViewEdocPage.prototype.visitPage = function(param){ 
 	if(param) {
		 browser.get(browser.baseUrl + param); 
	} else {
	 browser.get(browser.baseUrl + '/edocs/:edocId/view'); 
	}
}; 

/**
*Get title Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getTitle = function(){ 
 	return this.title.getText();
}; 

/**
*Get summary Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getSummary = function(){ 
 	return this.summary.getText();
}; 

/**
*Get content Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getContent = function(){ 
 	return this.content.getText();
}; 

/**
*Get contentPath Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getContentPath = function(){ 
 	return this.contentPath.getText();
}; 

/**
*Get imgPath Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getImgPath = function(){ 
 	return this.imgPath.getText();
}; 

/**
*Get type Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getType = function(){ 
 	return this.type.getText();
}; 

/**
*Get source Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getSource = function(){ 
 	return this.source.getText();
}; 

/**
*Get sourceType Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getSourceType = function(){ 
 	return this.sourceType.getText();
}; 

/**
*Get author Text
*@return {Promse}*/ 
ViewEdocPage.prototype.getAuthor = function(){ 
 	return this.author.getText();
}; 

/**
*Click Button: updateBtn
*/
ViewEdocPage.prototype.clickUpdateBtn = function(){ 
 	this.updateBtn.click();
}; 


 module.exports = ViewEdocPage;