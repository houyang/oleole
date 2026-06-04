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
  oplayerCons = require(path.resolve('./modules/oplayers/server/models/oplayer.server.constants'));

/**
 * Oplayer Schema
 */
var OplayerSchema = new Schema({
  statement: {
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
  playerLevel: {
    type: String,
    enum: oplayerCons.PLAYER_LEVELS,
    default: oplayerCons.LEVEL_RECREATION
  },
  preferPosition: {
    type: String,
    enum: oplayerCons.PLAYER_POSITIONS
  },
  experiences: [{
    startDate: {
      type: Date
    },
    endDate: {
      type: Date
    },
    teamName: {
      type: String
    },
    positions: [{
      type: String,
      enum: oplayerCons.PLAYER_POSITIONS
    }],
    clubName: {
      type: String
    },
    playerLevel: {
      type: String,
      enum: oplayerCons.PLAYER_LEVELS,
      default: oplayerCons.LEVEL_RECREATION
    },
    description: {
      type: String
    }
  }],
  favoritePlayer: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  profileScope: {
    type: String,
    enum: oplayerCons.PROFILE_SCOPES,
    default: oplayerCons.PROFILE_PUBLIC
  },
  favoriteTeam: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  playerStatus: {
    type: String,
    enum: oplayerCons.PLAY_STATUS,
    default: oplayerCons.PLAYER_ACTIVE
  },
  profileStatus: {
    type: String,
    enum: oplayerCons.PROFILE_STATUS,
    default: oplayerCons.PROFILE_CREATED
  },
  user: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  }
});

OplayerSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
/**
 * Unique values in array fields
 */
OplayerSchema.pre('save', function (next) {
  this.increment();
  if (this.user && this.user._id && !this._id)
    this._id = this.user._id;
  this.preferPositions = _.uniq(this.preferPositions);
  next();
});

OplayerSchema.statics.updateTeamCount = function (id, num) {
  if (num === 0) return;
  this.update({_id: id}, {$inc: {teamCount: num}});
};

OplayerSchema.methods.isActive = function () {
  return this.playerStatus === oplayerCons.PLAYER_ACTIVE;
};

mongoose.model('Oplayer', OplayerSchema);

