'use strict';

var path = require('path'),
    helper = require(path.resolve('./modules/core/tests/server/helper'));

exports.createDocument = function(agent, document, api,expectedStatus) {
  expectedStatus = expectedStatus || 200;

  var req = agent.post(api)
      .send(document)
      .expect(expectedStatus);
  return helper.endRequest(req);
};

exports.deleteDocument = function(agent, documentId, api, expectedStatus) {
  expectedStatus = expectedStatus || 204;
  var req = agent.delete(api + documentId)
      .expect(expectedStatus);
  return helper.endRequest(req);
};

exports.updateDocument = function(agent, document, api, expectedStatus) {
  expectedStatus = expectedStatus || 200;
  var req;
  if(document) {
    req = agent.put( api + document._id)
  } else {
    req = agent.put( api );
  }
  
  req.send(document).expect(expectedStatus);
  return helper.endRequest(req);
};

exports.loadDocument = function(agent, documentId, api, expectedStatus) {
  expectedStatus = expectedStatus || 200;
  var req;
  if(documentId) {
    req = agent.get( api + documentId)
  } else {
    req = agent.get( api );
  }
  req.expect(expectedStatus);

  return helper.endRequest(req);
};

exports.loadDocuments = function(agent, query, api, expectedStatus) {
  expectedStatus = expectedStatus || 200;
  var req = agent.get( api )
      .query(query)
      .expect(expectedStatus);

  return helper.endRequest(req);
};