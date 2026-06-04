'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema,
  Promise = require('promise'),
  path = require('path'),
  tournamentTeamCons = require(path.resolve('./modules/otournaments/server/models/otournamentteam.server.constants')),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  validate = require('mongoose-validator'),
  uniqueValidator = require('mongoose-unique-validator'),
  timestamps = require('mongoose-timestamp');

/**
 * OtournamentPlayer Schema
 */
var OtournamentPlayerSchema = new Schema({
  user: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    default: 'player',
    enum: ['player', 'captain']
  },
  team: {
    type: Schema.ObjectId,
    ref: 'Oteam',
    required: true
  },
  tournament: {
    type: Schema.ObjectId,
    ref: 'Otournament',
    required: true
  },
  division:{
    type: Schema.ObjectId,
    ref: 'Odivision',
    required: true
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
  firstName: {
    type: String,
    trim: true,
    default: '',
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 30]
            })
        ]
    //Validate: [validateLocalStrategyProperty, 'Please fill in your first name']
  },
  lastName: {
    type: String,
    trim: true,
    default: '',
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 30]
            })
        ]
    //Validate: [validateLocalStrategyProperty, 'Please fill in your last name']
  },
  displayName: {
    type: String,
    trim: true,
    required: 'user.displayName.required',
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 30]
            })
        ]
  },
  email: {
    type: String,
    trim: true,
    sparse: true,
    lowercase:true
  },
  phone: {
    type: String,
    trim: true
  },
  birthday: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male','female','other']
  },
  idType: {
    type: String,
    default: tournamentTeamCons.ID_TYPE_DRIVER_LICENSE,
    enum: tournamentTeamCons.ID_TYPES
  },
  idLast: {
    type: String,
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 4]
            })
        ]
  },
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
  jerseyNumber: {
    type: Number
  },
  isGuest: {
    type: Boolean,
    default: false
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
    default: tournamentTeamCons.PLAYER_STATUS_APPLIED,
    enum: tournamentTeamCons.PLAYER_STATUS 
  },
  affirmations:[{type: String}],
  liabilityAcceptance: {
    type: Boolean,
    default: false
  },
  aggreementAcceptance: {
    type: Boolean,
    default: false
  },
  insuranceAcceptance: {
    type: Boolean,
    default: false
  },
  tournamentPlayerNumber: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]

  },
  /**
   * notes from director/manager on player level.
   */
  memo: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
      })
    ]
  }
});

OtournamentPlayerSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

/**
 * Check for volunteer id if role is volunteer
 */
OtournamentPlayerSchema.pre('save', function(next) {
  this.increment();

  next();
});

OtournamentPlayerSchema.plugin(deepPopulate);

mongoose.model('OtournamentPlayer', OtournamentPlayerSchema);
