'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Message = mongoose.model('Message'),
	_ = require('lodash'),
    path = require('path'),
    errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller'));
var ObjectId = mongoose.Types.ObjectId;

/**
 * Adds a message to a thread
 */
exports.create = function(req, res, next) {
  var message = new Message(req.body);
  var thread = req.thread;

  message.sender = req.user;
  message.createdDate = Date.now();
  message.thread = thread;
  message.isHtml = false;

  message.save(function(err) {
    if (err) return res.status(400).sendValidationMessage(err);

    thread.updatedDate = Date.now();
    thread.viewers = [req.user];
    thread.lastMessageSender = req.user;
    thread.save();

    Message.populate(message, {path: 'sender', select: 'displayName imagePath'}, function(err, message) {
      if (err) return next(err);

      res.status(201).send(message);
    });
  });
};

/**
 * Gets messages of a thread
 */
exports.list = function(req, res, next) {
  var thread = req.thread;
  var q = {thread: req.thread._id};
  var paginator = require(path.resolve('./modules/paginator/server/services/paginator'))(req.query.page ? req.query.page : 1);
  paginator.createPaginationQuery(
      Message.find(q))
      .sort({createdDate: 'desc'})
      .populate('sender', 'displayName imagePath')
        .exec(function(err, messages) {
          if (err) return next(err);

          paginator.renderResponse(Message.find(q), messages, res);

          if (!thread.isViewed(req.user)) {
            thread.viewers.push(req.user);
            // Only update the viewers
            thread.updateViewers();
          }
        });
};

/**
 * Message authorization middleware
 */
exports.hasAuthorization = function(req, res, next) {
  if (req.message.user.id !== req.user.id) {
    return res.status(403).sendMessage('forbidden');
  }
  next();
};
