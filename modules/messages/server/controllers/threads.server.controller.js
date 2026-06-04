'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Thread = mongoose.model('Thread'),
    _ = require('lodash'),
    path = require('path'),
    middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
    utils = require(path.resolve('./modules/core/server/controllers/utils')),
    errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
    Promise = require('promise');

var ObjectId = require('mongoose').Types.ObjectId;

/**
 * Create a Thread
 */
exports.create = [
    middlewares.authentication,
    function(req, res) {
      var thread = new Thread(req.body);
      thread.createdBy = req.user;
      thread.viewers = [req.user];

      thread.save(function(err) {
        if (err) return res.status(400).sendValidationMessage(err);

        res.status(201).send(thread.toResponseObject(req.user));
      });
    }
];

exports.addReceiver = function(req, res) {
  var thread = req.thread;
  thread.receivers.push(req.user);
  thread.save(function(err) {
    if (err) return res.status(400).sendValidationMessage(err);

    return res.jsonp({message: 'Receiver added'});
  });
};

exports.search = function(req, res) {
  var type = req.query.type !== undefined ? req.query.type : 'personal';
  // Filter unread threads or not
  var unread = req.query.unread !== undefined ? req.query.unread === 'true' || req.query.unread === '1' : false;
  var user = req.user;

  if (!user) {
    return res.status(401).sendMessage('not_authenticated');
  }

  var createQuery = function() {
    return Thread.search(req.user, type, unread);
  };

  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page ? req.query.page : 1);
  createQuery().then(function(query) {
    query = query.query;
    query.sort({updatedDate: 'desc'})
        .populate('oteam', 'name imagePath')
        .populate('createdBy', 'displayName imagePath')
        .populate('receivers', 'displayName imagePath')
        .populate('lastMessageSender', 'displayName imagePath')
     .populate('oclub', 'name imagePath')
     .populate('otournament', 'title imagePath')
     .populate('ofields', 'title imagePath');
    paginator.createPaginationQuery(query).exec(function(err, threads) {
      if (err) return res.status(400).sendValidationMessage(err);

      var items = [];
      threads.forEach(function(thread) {
        items.push(thread.toResponseObject(req.user));
      });

      createQuery().then(function(countQuery) {
        paginator.renderResponse(countQuery.query, items, res);
      });
    });
  });
};

/**
 * Checks if a user can access a thread
 */
var isAllowed = function(user, thread) {
  if (thread.createdBy.equals(user._id)) {
    return true;
  }

  if (thread.receivers.indexOf(user._id) > -1) {
    return true;
  }
  /*
      If (thread.category === 'oteam') {
          return thread.oteam.equals(user.managedVteamId);
      } else if (thread.category === 'oclub') {
          return thread.oclub.equals(user.managedSorgId);
      } else if (thread.category === 'ogame') {
          if (thread.ogame.oclub && thread.ogame.oclub.equals(user.managedSorgId)) {
              return true;
          }
          if (thread.ogame.createdBy && thread.ogame.createdBy.equals(user.managedSorgId)) {
              return true;
          }
      } else if (thread.category === 'otournament') {
          if (thread.otournament.oteam && thread.otournament.oteam.equals(user.managedVteamId)) {
              return true;
          }
          if (thread.otournament.createdBy && thread.otournament.createdBy.equals(user.managedVteamId)) {
              return true;
          }
          if (thread.otournament.oclub && thread.otournament.oclub.equals(user.managedSorgId)) {
              return true;
          }
          if (thread.otournament.seniorUsers && thread.otournament.seniorUsers.indexOf(user._id) > -1) {
              return true;
          }
      }
*/
  return false;
};

/**
 * Thread middleware
 */
exports.threadById = [
    middlewares.authentication,
    middlewares.validateObjectId(),
    function(req, res, next, id) {
      Thread.findOne({_id: id})
       //   .populate('ogame', 'title oclub createdBy')
      //    .populate('otournament', 'title oteam createdBy oclub seniorUsers')
            .exec(function(err, thread) {
              if (err) return next(err);
              if (!thread) {
                return res.status(404).sendMessage('not_found');
              }

              req.thread = thread ;

              next();
            });
    },
    middlewares.authorization(function(req) {
      return isAllowed(req.user, req.thread);
    })
];

/**
 * Show the current Thread
 */
exports.read = function(req, res) {
  var populate = function(category) {
    if (req.thread.category !== category) {
      return Promise.resolve();
    }

    return new Promise(function(resolve, reject) {
      Thread.populate(req.thread, {path: category, select: 'name'}, function(err, thread) {
        if (err) {
          return reject(err);
        }
        req.thread = thread;
        resolve();
      });
    });
  };

  var populateCreator = function() {
    return new Promise(function(resolve, reject) {
      Thread.populate(req.thread, {path: 'createdBy', select: 'displayName imagePath'}, function(err, thread) {
        if (err) {
          return reject(err);
        }
        req.thread = thread;
        resolve();
      });
    });
  };

  Promise.all([
  //    Populate('oteam'),
 //     populate('oclub'),
      populateCreator()
    ]).then(function() {
      res.jsonp(req.thread.toResponseObject(req.user));
    });

};

exports.countUnread = function(req, res) {
  if (!req.user) {
    return res.status(401).sendMessage('not_authenticated');
  }
  Thread.search(req.user, 'all', true)
        .then(function(query) {
          query.query.count(function(err, total) {
            if (err) throw err;

            return res.jsonp({total: total});
          });
        });
};
