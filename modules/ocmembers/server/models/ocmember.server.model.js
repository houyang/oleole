'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  Promise = require('promise'),
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  timestamps = require('mongoose-timestamp'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  ocmemberCons = require(path.resolve('./modules/ocmembers/server/models/ocmember.server.constants'));

/**
 * Ocmember Schema
 */
var OcmemberSchema = new Schema({
  role: {
    type: String,
    enum: userCons.CLUB_ROLES,
    default: userCons.ROLE_PLAYER
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  user: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  club: {
    type: Schema.ObjectId,
    ref: 'Oclub',
    required: true
  },
  /**
   * Required if role is player
   */
  player: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  addedBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  /**
   * Required if updated
   */
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ocmemberCons.OCMEMBER_STATUS,
    default: ocmemberCons.STATUS_APPLIED
  }
});

OcmemberSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});


OcmemberSchema.pre('save', function (next) {
  this.increment();

  next();
});

OcmemberSchema.plugin(deepPopulate);

mongoose.model('Ocmember', OcmemberSchema);
