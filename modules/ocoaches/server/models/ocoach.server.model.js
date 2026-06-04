'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  _ = require('lodash'),
  Schema = mongoose.Schema,
  timestamps = require('mongoose-timestamp'),
  validate = require('mongoose-validator'),
  path = require('path'),
  ocoachCons = require(path.resolve('./modules/ocoaches/server/models/ocoach.server.constants'));

/**
 * Ocoach Schema
 */
var OcoachSchema = new Schema({
  statement: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  licenses: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  description: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 500]
      })
    ]
  },
  score: {
    type: Number,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  teamCount: {
    type: Number,
    default: 0
  },
  tournamentCount: {
    type: Number,
    default: 0
  },
  gameCount: {
    type: Number,
    default: 0
  },
  winCount: {
    type: Number,
    default: 0
  },
  lossCount: {
    type: Number,
    default: 0
  },
  tieCount: {
    type: Number,
    default: 0
  },
  profileStatus: {
    type: String,
    enum: ocoachCons.PROFILE_STATUS,
    default: ocoachCons.PROFILE_CREATED
  },
  status: {
    type: String,
    enum: ocoachCons.COACH_STATUS,
    default: ocoachCons.STATUS_ACTIVE
  },
  qualification: {
    type: String,   
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  user: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  }
});

OcoachSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
/**
 * Unique values in array fields
 */
OcoachSchema.pre('save', function (next) {
  this.increment();
  if (this.user && this.user._id && !this._id)
    this._id = this.user._id;
  next();
});

OcoachSchema.statics.updateTeamCount = function (id, num) {
  if (num === 0) return;
  this.update({_id: id}, {$inc: {teamCount: num}});
};

mongoose.model('Ocoach', OcoachSchema);

