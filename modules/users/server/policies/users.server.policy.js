'use strict';

exports.invokeRolesPolicies = function() {

};

exports.isAllowed = function(req, res, next) {
  if (!req.user) {
    return res.status(401).sendMessage('not_authenticated');
  }

  next();
};
