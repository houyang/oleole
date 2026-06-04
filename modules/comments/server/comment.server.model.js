'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Promise = require('promise'),
  Schema = mongoose.Schema,
  validate = require('mongoose-validator'),
  timestamps = require('mongoose-timestamp'),
  path = require('path'),
  commentCons = require(path.resolve('./modules/comments/server/models/comment.server.constants'));


/**
 * Comment Schema
 */
var CommentSchema = new Schema({
  description: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 500]
      })
    ]
  },
  opinionType: {
    type: String,
    enum: commentCons.CATEGORY_GAME,
    default: commentCons.COMMENT_CATEGORIES
  },
  status: {
    type: String,
    enum: commentCons.STATUS_ACTIVE,
    default: commentCons.COMMENT_STATUS
  },
  referedObjId: {
    type: Schema.ObjectId
  },
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  }
});
CommentSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
CommentSchema.pre('save', function(next) {
  this.increment();

  next();
});

mongoose.model('Comment', CommentSchema);
