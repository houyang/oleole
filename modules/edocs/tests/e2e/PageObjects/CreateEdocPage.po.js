'use strict'; 
/**
@Constructor
*Name: CreateEdoc
*/

function CreateEdocPage () { 
	this.title = element(by.model('edoc.title')); 
	this.summary = element(by.model('edoc.summary')); 
	this.content = element(by.model('edoc.content')); 
	this.contentPath = element(by.model('edoc.contentPath')); 
	this.imgPath = element(by.model('edoc.imagePath'));
	this.type = element(by.model('edoc.type')); 
	this.source = element(by.model('edoc.source')); 
	this.sourceType = element(by.model('edoc.sourceType')); 
	this.author = element(by.model('edoc.author')); 
	this.submitBtn = element(by.css('input[type="submit"]')); 
}; 

/**
*Visit Page 
*/ 
CreateEdocPage.prototype.visitPage = function(param){ 
 	if(param) {
		 browser.get(browser.baseUrl + param); 
	} else {
	 browser.get(browser.baseUrl + '/edocs/create'); 
	}
}; 

/**
*Visit Update Page 
*/ 
CreateEdocPage.prototype.visitUpdatePage = function(){ 
 	 browser.get(browser.baseUrl + '/edocs/:edocId/edit'); 
}; 

/**
*Set Model:  title
*/
CreateEdocPage.prototype.setTitle = function(title){ 
 	this.title.sendKeys(title); 
}; 

/**
*Get Model value:  title
*/
CreateEdocPage.prototype.getTitle = function(){ 
 	return this.title.getAttribute('value');
}; 

/**
*Set Model:  summary
*/
CreateEdocPage.prototype.setSummary = function(summary){ 
 	this.summary.sendKeys(summary); 
}; 

/**
*Get Model value:  summary
*/
CreateEdocPage.prototype.getSummary = function(){ 
 	return this.summary.getAttribute('value');
}; 

/**
*Set Model:  content
*/
CreateEdocPage.prototype.setContent = function(content){ 
 	this.content.sendKeys(content); 
}; 

/**
*Get Model value:  content
*/
CreateEdocPage.prototype.getContent = function(){ 
 	return this.content.getAttribute('value');
}; 

/**
*Set Model:  contentPath
*/
CreateEdocPage.prototype.setContentPath = function(contentPath){ 
 	this.contentPath.sendKeys(contentPath); 
}; 

/**
*Get Model value:  contentPath
*/
CreateEdocPage.prototype.getContentPath = function(){ 
 	return this.contentPath.getAttribute('value');
}; 

/**
*Set Model:  imgPath
*/
CreateEdocPage.prototype.setImgPath = function(imgPath){ 
 	this.imgPath.sendKeys(imgPath); 
}; 

/**
*Get Model value:  imgPath
*/
CreateEdocPage.prototype.getImgPath = function(){ 
 	return this.imgPath.getAttribute('value');
}; 

/**
*Set Model:  type
*/
CreateEdocPage.prototype.setType = function(type){ 
 	this.type.sendKeys(type); 
}; 

/**
*Get Model value:  type
*/
CreateEdocPage.prototype.getType = function(){ 
 	return this.type.getAttribute('value');
}; 

/**
*Set Model:  source
*/
CreateEdocPage.prototype.setSource = function(source){ 
 	this.source.sendKeys(source); 
}; 

/**
*Get Model value:  source
*/
CreateEdocPage.prototype.getSource = function(){ 
 	return this.source.getAttribute('value');
}; 

/**
*Set Model:  sourceType
*/
CreateEdocPage.prototype.setSourceType = function(sourceType){ 
 	this.sourceType.sendKeys(sourceType); 
}; 

/**
*Get Model value:  sourceType
*/
CreateEdocPage.prototype.getSourceType = function(){ 
 	return this.sourceType.getAttribute('value');
}; 

/**
*Set Model:  author
*/
CreateEdocPage.prototype.setAuthor = function(author){ 
 	this.author.sendKeys(author); 
}; 

/**
*Get Model value:  author
*/
CreateEdocPage.prototype.getAuthor = function(){ 
 	return this.author.getAttribute('value');
}; 

/**
*Click Button: submitBtn
*/
CreateEdocPage.prototype.clickSubmitBtn = function(){ 
 	this.submitBtn.click();
}; 


 module.exports = CreateEdocPage;