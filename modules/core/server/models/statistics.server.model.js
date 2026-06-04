'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema,
    timestamps = require('mongoose-timestamp');

/**
 * Location Schema
 */
var StatisticsSchema = new Schema({
  gameCount: {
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
  playerCount: {
    type: Number,
    default: 0
  },
  coachCount: {
    type: Number,
    default: 0
  },
  refereeCount: {
    type: Number,
    default: 0
  },
  goalCount: {
    type: Number,
    default: 0
  },
  yellowCount: {
    type: Number,
    default: 0
  },
  redCount: {
    type: Number,
    default: 0
  },
  clubCount: {
    type: Number,
    default: 0
  }
});

StatisticsSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
mongoose.model('Statistics', StatisticsSchema);
