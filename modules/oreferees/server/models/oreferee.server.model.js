'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  _ = require('lodash'),
  Schema = mongoose.Schema,
  validate = require('mongoose-validator'),
  timestamps = require('mongoose-timestamp'),
  path = require('path'),
  orefereeCons = require(path.resolve('./modules/oreferees/server/models/oreferee.server.constants'));

/**
 * Oreferee Schema
 */
var OrefereeSchema = new Schema({
  statement: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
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

  reviewCount: {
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
  redCount: {
    type: Number,
    default: 0
  },
  yellowCount: {
    type: Number,
    default: 0
  },
  score: {
    type: Number,
    default: 0
  },
  profileStatus: {
    type: String,
    enum: orefereeCons.PROFILE_STATUS,
    default: orefereeCons.PROFILE_CREATED
  },
  status: {
    type: String,
    enum: orefereeCons.REFEREE_STATUS,
    default: orefereeCons.STATUS_ACTIVE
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

OrefereeSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
/**
 * Unique values in array fields
 */
OrefereeSchema.pre('save', function (next) {
  this.increment();
  if (this.user && this.user._id && !this._id)
    this._id = this.user._id;
  next();
});

OrefereeSchema.statics.updateOrgCount = function (id, num) {
  if (num === 0) return;
  this.update({_id: id}, {$inc: {orgCount: num}});
};

mongoose.model('Oreferee', OrefereeSchema);
