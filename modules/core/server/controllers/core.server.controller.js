'use strict';

var mongoose = require('mongoose'),
    Otournament = mongoose.model('Otournament');
/**
 * Render the main applicaion page
 */
exports.renderIndex = function(req, res) {
  var reload = false;
  if (process.env.NODE_ENV === 'development' && req.query.reload !== '0') {
    reload = true;
  }

  res.render('modules/core/server/views/index', {
    user: req.user || null,
    reload: reload
  });
};


/**
 * Render the tournament home page
 */
exports.renderTournament = function(req, res, next) {
  var reload = false;
  if (process.env.NODE_ENV === 'development' && req.query.reload !== '0') {
    reload = true;
  }
  
  res.render('modules/core/server/views/tournament', {
    user: req.user || null,
    reload: reload,
    otournament: req.otournament
  });
};



/**
 * Render the Team home page
 */
exports.renderTeam = function(req, res, next) {
  var reload = false;
  if (process.env.NODE_ENV === 'development' && req.query.reload !== '0') {
    reload = true;
  }

  res.render('modules/core/server/views/team', {
    user: req.user || null,
    oteam: req.oteam,
    reload: reload
  });
};


/**
 * Render the Team home page
 */
exports.renderClub = function(req, res, next) {
  var reload = false;
  if (process.env.NODE_ENV === 'development' && req.query.reload !== '0') {
    reload = true;
  }

  res.render('modules/core/server/views/club', {
    user: req.user || null,
    oclub: req.oclub,
    reload: reload
  });
};


/**
 * Render the server error page
 */
exports.renderServerError = function(req, res) {
  res.status(500).render('modules/core/server/views/500', {
    error: 'Oops! Something went wrong...'
  });
};

/**
 * Render the server not found page
 */
exports.renderNotFound = function(req, res) {
  res.status(404).render('modules/core/server/views/404', {
    url: req.originalUrl
  });
};
