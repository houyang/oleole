'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  ObjectId = mongoose.Types.ObjectId,
  Promise = require('promise'),
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  timestamps = require('mongoose-timestamp'),
  path = require('path'),
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants'));

/**
 * Otmember Schema
 */
var OtmemberSchema = new Schema({
  user: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  /*player: {
     type: Schema.ObjectId,
     ref: 'Oplayer',
     required: true
   */
  position1: {
    type: String,
    enum: oplayerCons.PLAYER_POSITIONS
  },
  position2: {
    type: String,
    enum: oplayerCons.PLAYER_POSITIONS
  },
  team: {
    type: Schema.ObjectId,
    ref: 'Oteam',
    required: true
  },
  jerseyNumber: {
    type: Number
  },
  gameCount: {
    type: Number,
    default: 0
  },
  goalCount: {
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
  joinDate: {
    type: Date,
    default: Date.now
  },
  /**
   * Required if updated
   */
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  addedBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: otmemberCons.OTMEMBER_STATUS,
    default: otmemberCons.STATUS_APPLIED
  }
});

OtmemberSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});


OtmemberSchema.pre('save', function (next) {
  this.increment();

  next();
});

OtmemberSchema.plugin(deepPopulate);

OtmemberSchema.statics.activeMemberCount = function (oteamId) {
  var _this = this;
  return new Promise(function (resolve, reject) {
    _this.count({oteam: oteamId, status: 'active'}, function (err, count) {
      if (err) return reject(err);
      resolve(count);
    });
  });
};

OtmemberSchema.statics.exists = function (oteam, user) {
  var _this = this;
  var oteamId, userId;

  if (oteam.constructor === mongoose.Types.ObjectId) {
    oteamId = oteam;
  } else {
    oteamId = oteam._id;
  }

  if (user.constructor === mongoose.Types.ObjectId) {
    userId = user;
  } else {
    userId = user._id;
  }

  return Promise.resolve(_this.findOne({team: oteamId, user: userId}).exec())
    .then(function(otmember) {
      return otmember ? true : false;
    });
};

OtmemberSchema.methods.toResponseObject = function() {
  var result = this.toObject();
  if (!(this.user instanceof ObjectId)) {
    result.user = this.user.toResponseObject();
  }
  if (!(this.addedBy instanceof ObjectId)) {
    result.addedBy = this.addedBy.toResponseObject();
  }
  return result;
};

mongoose.model('Otmember', OtmemberSchema);
