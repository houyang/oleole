'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
	Schema = mongoose.Schema,
    timestamps = require('mongoose-timestamp');

/**
 * Review Schema
 */
var ReviewSchema = new Schema({
  score: {
    type: Number,
    default: 3
  },
  attitudeScore: {
    type: Number,
    default: 3
  },
  timeScore: {
    type: Number,
    default: 3
  },
  skillScore: {
    type: Number,
    default: 3
  },
  qualityScore: {
    type: Number,
    default: 3
  },
  difficultyScore: {
    type: Number,
    default: 3
  },
  title: {
    type: String
  },
  feedback: {
    type: String
  },
  pros: {
    type: String
  },
  cons: {
    type: String
  },
  recommended: {
    type: String,
    default: 'yes',
    enum: ['yes', 'no', 'unkonwn']
  },
  reviewer: {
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
  reviewType: {
    type: String,
    default: 'vservice',
    enum: ['referee', 'tournament','team', 'player']
  },
  /**
   * Required if reviewType is referee
   */
  referee: {
    type: Schema.ObjectId,
    ref: 'Oreferee'
  },
  /**
   * Required if reviewType is tournament
   */
  tournament: {
    type: Schema.ObjectId,
    ref: 'Otournament'
  },
  /**
   * Required if reviewType is team
   */
  team: {
    type: Schema.ObjectId,
    ref: 'Oteam'
  },
  /**
   * Required if reviewType is player
   */
  player: {
    type: Schema.ObjectId,
    ref: 'Oplayer'
  }
});

ReviewSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

ReviewSchema.pre('save', function(next) {
  this.increment();
  //Caculate the overall score as the average of attitude, time, skill and quality score
  this.score = (this.attitudeScore + this.timeScore + this.skillScore + this.qualityScore) / 4;

  next();
});

mongoose.model('Review', ReviewSchema);
