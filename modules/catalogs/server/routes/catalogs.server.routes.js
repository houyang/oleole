'use strict';

module.exports = function(app) {
  var catalogs = require('../controllers/catalogs.server.controller');

  // Catalogs Routes
  app.route('/api/catalogs')
  .get(catalogs.list);
  //.post(users.requiresLogin, catalogs.create);

  app.route('/api/catalogs/:catalogId')
  .get(catalogs.read);
  //.put(users.requiresLogin, catalogs.hasAuthorization, catalogs.update)
  //.delete(users.requiresLogin, catalogs.hasAuthorization, catalogs.delete);

  // Finish by binding the Catalog middleware
  app.param('catalogId', catalogs.catalogByID);
};
