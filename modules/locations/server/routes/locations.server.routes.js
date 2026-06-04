'use strict';

module.exports = function(app) {
  var locations = require('../controllers/locations.server.controller');

  // Locations Routes
  app.route('/api/locations')
  .get(locations.list);

  app.route('/api/locations/:locationId')
  .get(locations.read);

  app.route('/api/locations/:countryId/states')
      .get(locations.statesList);
  app.route('/api/locations/:stateId/cities')
      .get(locations.citiesList);
  app.route('/api/locations/:stateOrCityId/districts')
      .get(locations.districtsList);

  // Finish by binding the Location middleware
  app.param('locationId', locations.locationByID);
};
