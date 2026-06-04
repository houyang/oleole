'use strict';

var mongoose = require('mongoose'),
    Statistics = mongoose.model('Statistics');

/**
 * Return row of statistics
 * @param req
 * @param res
 */
exports.statistics = function(req, res) {
  Statistics.findOne().sort({updatedDate: -1}).exec(function(err, result) {
    if (err) {
      return res.status(400).json({
        message: err
      });
    }
    return res.json(result);
  });
};
