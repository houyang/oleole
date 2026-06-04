'use strict';

/**
 * Module dependencies.
 */
var ofields = require('../controllers/ofields.server.controller'),
    path = require('path'),
    middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
    userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
    fieldsPolicy = require('../policies/ofields.server.policy');

module.exports = function(app) {
  app.route('/api/ofields')
      .get(ofields.search)
      .post(middlewares.authentication, 
            ofields.create);

  app.route('/api/ofields/:ofieldId')
      .get(ofields.read)
      .put(fieldsPolicy.isAllowed, ofields.update)
      .delete(fieldsPolicy.isAllowed, ofields.delete);

  app.param('ofieldId', middlewares.validateObjectId());
  app.param('ofieldId', ofields.ofieldByID);
};
