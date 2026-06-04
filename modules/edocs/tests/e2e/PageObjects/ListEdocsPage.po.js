'use strict'; 
/**
@Constructor
*Name: ListEdocs
*/

function ListEdocsPage () { 
	this.title = element(by.binding('edoc.title')); 
	this.summary = element(by.binding('edoc.summary')); 
	this.contentPath = element(by.binding('edoc.contentPath')); 
	this.imgPath = element(by.binding('edoc.imagePath'));
	this.type = element(by.binding('edoc.type')); 
	this.author = element(by.binding('edoc.author')); 
	this.createdDate = element(by.binding('edoc.createdDate')); 
	this.edocList = element.all(by.repeater('edoc in edocs'))
}; 

/**
*Visit Page 
*/ 
ListEdocsPage.prototype.visitPage = function(param){ 
 	if(param) {
		 browser.get(browser.baseUrl + param); 
	} else {
	 browser.get(browser.baseUrl + '/edocs'); 
	}
}; 

/**
*Get title Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getTitle = function(){ 
 	return this.title.getText();
}; 

/**
*Get summary Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getSummary = function(){ 
 	return this.summary.getText();
}; 

/**
*Get contentPath Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getContentPath = function(){ 
 	return this.contentPath.getText();
}; 

/**
*Get imgPath Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getImgPath = function(){ 
 	return this.imgPath.getText();
}; 

/**
*Get type Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getType = function(){ 
 	return this.type.getText();
}; 

/**
*Get author Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getAuthor = function(){ 
 	return this.author.getText();
}; 

/**
*Get createdDate Text
*@return {Promse}*/ 
ListEdocsPage.prototype.getCreatedDate = function(){ 
 	return this.createdDate.getText();
}; 

/**
*Get edoc List 
*/
ListEdocsPage.prototype.getEdocList = function(){ 
 	return this.edocList;
}; 

/**
*Get edoc List Count 
*@return {Promse}*/ 
ListEdocsPage.prototype.getEdocCount = function(){ 
 	return this.edocList.count();
}; 


 module.exports = ListEdocsPage;