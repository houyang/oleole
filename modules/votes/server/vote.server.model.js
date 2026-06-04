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
  voteCons = require(path.resolve('./modules/votes/server/models/comment.server.constants'));


/**
 * Comment Schema
 */
var VoteSchema = new Schema({
  vote: {
    type: String,
    enum: voteCons.VOTE_GOOD,
    default: voteCons.COMMENT_VOTES
  },
  status: {
    type: String,
    enum: voteCons.STATUS_ACTIVE,
    default: voteCons.COMMENT_STATUS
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
VoteSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
VoteSchema.pre('save', function(next) {
  this.increment();

  next();
});

mongoose.model('Vote', VoteSchema);
