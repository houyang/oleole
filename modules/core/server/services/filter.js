'use strict';
(function() {

  /**
   * Filter by location
   * @param results
   * @returns {*}
   */
  exports.filterByLocation = function(results) {
    results = results.filter(function(result) {
      if (result.location || result.address || result.preferLocations || (result.user && result.user.address)) {
        return true;
      }
      return false;
    });
    return results;
  };

  /**
   * Search Fields to look for in user profile when querying with keyword
   * @type {string[]}
   */
  var userSearchFields = ['displayName'];

  /**
   * Filter by user info
   * @param results
   * @param keywords
   * @returns {*}
   */

  exports.filterByUserInfo = function(results, keywords) {
    results = results.filter(function(result) {
      var user = result.user;
      if (user) {
        return true;
      }
      return false;
    });

    return results;
  };
})();

