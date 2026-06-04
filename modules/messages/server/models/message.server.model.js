'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema,
    timestamps = require('mongoose-timestamp');

/**
 * Message Schema
 */
var MessageSchema = new Schema({
  sender: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  thread: {
    type: Schema.ObjectId,
    ref: 'Thread',
    required: true
  },
  body: {
    type: String,
    required: 'message.body.required'
  },
  isHtml: {
    type: Boolean,
    default: false
  }
});

MessageSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
mongoose.model('Message', MessageSchema);
