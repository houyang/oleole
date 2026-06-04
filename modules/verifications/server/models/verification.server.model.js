'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema,
    timestamps = require('mongoose-timestamp');
/**

/**
 * Verification Schema
 */
var VerificationSchema = new Schema({
  key: {
    type: String,
    trim: true
  },
  score: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    default: 'email'
  },
  expireDate: {
    type: Date
  },
  user: {
    type: Schema.ObjectId,
    ref: 'User'
  }
});

VerificationSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

mongoose.model('Verification', VerificationSchema);
