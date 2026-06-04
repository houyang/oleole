'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  path = require('path'),
  tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
  uniqueArrayElement = require(path.resolve('./modules/core/server/plugins/unique-array-elements')),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  validate = require('mongoose-validator'),
  timestamps = require('mongoose-timestamp');

/**
 * OtournamentTeam Schema
 */
var OtournamentTeamSchema = new Schema({
  gameCount: {
    type: Number,
    default: 0
  },
  winCount: {
    type: Number,
    default: 0
  },
  tieCount: {
    type: Number,
    default: 0
  },
  lossCount: {
    type: Number,
    default: 0
  },
  score: {
    type: Number,
    default: 0
  },
  goalCount: {
    type: Number,
    default: 0
  },
  lossGoalCount: {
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
  playerCount: {
    type: Number,
    default: 0
  },
  rank: {
    type: Number,
    default: 100
  },
  club: {
    type: Schema.ObjectId,
    ref: 'Oclub'
  },
  team: {
    type: Schema.ObjectId,
    ref: 'Oteam',
    required: true
  },
  contactName: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  phone: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  email: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  captains:[{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  players:[{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  managers:[{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  coaches:[{
    type: Schema.ObjectId,
    ref: 'Ocoach'
  }],
  division: {
    type: Schema.ObjectId,
    ref: 'Odivision',
    required: true
  },
  tournament: {
    type: Schema.ObjectId,
    ref: 'Otournament',
    required: true
  },
  status: {
    type: String,
    default: tournamentTeamCons.TEAM_STATUS_APPLIED,
    enum: tournamentTeamCons.TEAM_STATUS
  },
  playersApprovalStatus: {
    type: Boolean,
    default: false
  },
  insuranceAcceptance: {
    type: Boolean,
    default: false
  },
  group: {
    type: String,
    validate: [
      validate({
        validator: function(group) {
          return this.division.groups && this.division.groups.indexOf(group) > -1;
        },
        message: 'otournamentteam.group.notexists'
      })
    ]
  },
  symbol: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 5],
        message: 'otournamentteam.symbol.length'
      }),
      validate({
        validator: function(val) {
          return val.match(/^[a-zA-Z0-9.]*$/);
        },
        message: 'otournamentteam.symbol.characters'
      })
    ]
  }
});

OtournamentTeamSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

OtournamentTeamSchema.plugin(deepPopulate);
OtournamentTeamSchema.plugin(uniqueArrayElement, {field: 'players'});
OtournamentTeamSchema.plugin(uniqueArrayElement, {field: 'captains'});
OtournamentTeamSchema.plugin(uniqueArrayElement, {field: 'managers'});
OtournamentTeamSchema.plugin(uniqueArrayElement, {field: 'coaches'});

/**
 * Check for conditional required fields
 */
OtournamentTeamSchema.pre('save', function(next) {
  this.increment();
  next();
});

OtournamentTeamSchema.methods.toResponseObject = function() {
  return this.toObject();
};

OtournamentTeamSchema.methods.hasPlayer = function(targetPlayer) {
  return this.players.some(function(player) {
    return utils.equals(player, targetPlayer);
  });
};
OtournamentTeamSchema.methods.hasCaptain = function(targetCaptain) {
  return this.captains.some(function(captain) {
    return utils.equals(captain, targetCaptain);
  });
};
OtournamentTeamSchema.methods.removePlayer = function(targetPlayer) {
  var _this = this;
  _this.players.some(function(player, index) {
    if (!utils.equals(player, targetPlayer)) return false;

    _this.players.splice(index, 1);
    // break loop by return true
    return true;
  });
};
OtournamentTeamSchema.methods.removeCaptain = function(targetCaptain) {
  var _this = this;
  _this.captains.some(function(captain, index) {
    if (!utils.equals(captain, targetCaptain)) return false;

    _this.captains.splice(index, 1);
    // break loop by return true
    return true;
  });
};

mongoose.model('OtournamentTeam', OtournamentTeamSchema);
