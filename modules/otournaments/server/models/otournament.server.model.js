'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  path = require('path'),
  tournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  validate = require('mongoose-validator'),
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  uniqueCodeGenerator = require(path.resolve('./modules/core/server/plugins/unique-code-generator')),
  uniqueArrayElement = require(path.resolve('./modules/core/server/plugins/unique-array-elements')),
  policy = require('../policies/otournaments.server.policy'),
  crypto = require('crypto'),
  uniqueValidator = require('mongoose-unique-validator'),
  timestamps = require('mongoose-timestamp');

/**
 * Otournament Schema
 */
var OtournamentSchema = new Schema({
  title: {
    type: String,
    required: 'otournament.title.required',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  series: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  seasonId: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 20]
      })
    ]
  },
  description: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 1000]
      })
    ]
  },
  code: {
    type: String,
    unique: true,
    required: 'tournament.code.required',
    match: [/^[a-zA-Z0-9_.\-@]+$/, 'tournament.code.invalid'],
    trim: true,
    lowercase:true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [3, 64]
      })
    ]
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
  scheduleType: {
    type: String,
    default: tournamentCons.TOURNAMENT_2ROUND_ROBIN,
    enum: tournamentCons.TOURNAMENT_TYPES
  },
  gameTimes: [{
    type: String,
    default: tournamentCons.TIME_PM,
    enum: tournamentCons.GAME_TIME
  }],
  gameDays: [{
    type: String,
    default: tournamentCons.DAY_SAT,
    enum: tournamentCons.GAME_WEEKDAYS
  }],
  competenceLevel: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 10]
      })
    ]
  },
  visibility: {
    type: String,
    default: tournamentCons.VIEW_PUBLIC,
    enum: tournamentCons.VIEW_SCOPES
  },
  winPoints: {
    type: Number,
    default: 3
  },
  tiePoints: {
    type: Number,
    default: 1
  },
  lossPoints: {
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
  playerCount: {
    type: Number,
    default: 0
  },
  teamCount: {
    type: Number,
    default: 0
  },
  clubCount: {
    type: Number,
    default: 0
  },
  divisionCount: {
    type: Number,
    default: 1
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: Date.now
  },
  signupCode: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 10]
      })
    ]
  },
  signupLastDate: {
    type: Date
  },
  roastSealDate: {
    type: Date
  },
  contactName: {
    type: String,
    default: '',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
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
  socialAccounts: [{
    type: String,
    accountName: String
  }],
  website: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  signupType: {
    type: String,
    default: tournamentCons.OPEN_SIGNUP,
    enum: tournamentCons.SIGNUP_TYPES
  },
  liabilityRelease: {
    type: String,
    default: tournamentCons.OFFLINE_RELEASE,
    enum: tournamentCons.LIABILITY_TYPES
  },
  insurancePolicy: {
    type: String,
    default: tournamentCons.INSURANCE_REQUIRED,
    enum: tournamentCons.INSURANCE_TYPES
  },
  agreementLink: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  affirmations: [{
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
      })
    ]
  }],
  location: {
    type: Schema.ObjectId,
    ref: 'Location'
  },
  status: {
    type: String,
    default: tournamentCons.STATUS_SIGNUP,
    enum: tournamentCons.RUNNING_STATUS
  },
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
  coverImageLink: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 500]
      })
    ]
  },
  sponsors: [{
    type: Schema.ObjectId,
    ref: 'Sponsor'
  }],
  referees: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  directors: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  organizer: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
      })
    ]
  },
  organizerUrl: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
      })
    ]
  },
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  }
});

OtournamentSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

/**
 * Check for conditional required fields
 */
OtournamentSchema.pre('save', function(next) {
  if (this.imagePath.medium){
    if(!this.imagePath.small)
      this.imagePath.small = this.imagePath.medium;
    if(!this.imagePath.large)
      this.imagePath.large = this.imagePath.medium;
  } 
  else { 
    if (this.signupType === tournamentCons.OPEN_SIGNUP) {
      this.imagePath.small = 'img/tournaments/tournament_a48.jpg';
      this.imagePath.medium = 'img/tournaments/tournament_a96.jpg';
      this.imagePath.large = 'img/tournaments/tournament_a192.jpg';
    }
    else {
      this.imagePath.small = 'img/tournaments/tournament_b48.jpg';
      this.imagePath.medium = 'img/tournaments/tournament_b96.jpg';
      this.imagePath.large = 'img/tournaments/tournament_b192.jpg';        
    }
  }
  this.increment();

  next();
});

/**
 * automatically generate signupCode for signupType = INVITE_SIGNUP
 */
OtournamentSchema.pre('save', function(next) {
  var _this = this;
  if (this.signupType === tournamentCons.INVITE_SIGNUP && !this.signupCode) {
    return crypto.randomBytes(10, function(err, buffer) {
      _this.signupCode = buffer.toString('hex').substring(0, 10);
      next();
    });
  }

  next();
});

OtournamentSchema.plugin(deepPopulate);
OtournamentSchema.plugin(uniqueCodeGenerator);
OtournamentSchema.plugin(uniqueArrayElement, {field: 'directors'});
OtournamentSchema.plugin(uniqueValidator, {message: 'tournament.{PATH}.unique'});


/**
 * Find possible not used username
 */
OtournamentSchema.statics.findUniqueCode = function (code, suffix, callback) {
  var _this = this;
  var possibleCode = code + (suffix || '');

  _this.findOne({
    code: possibleCode
  }, function (err, user) {
    if (!err) {
      if (!user) {
        callback(possibleCode);
      } else {
        return _this.findUniqueCode(code, (suffix || 0) + 1, callback);
      }
    } else {
      callback(null);
    }
  });
};

OtournamentSchema.methods.toResponseObject = function(req) {
  var otournament = this.toObject();

  if (!this.isSelected('createdBy') && !this.isSelected('directors')) {
    return otournament;
  }


  if (req && req.user) {
    otournament.isGranted = policy.isGranted(req, this);
  } else {
    otournament.isGranted = false;
  }

  if (!otournament.isGranted) {
    delete otournament.directors;
    delete otournament.createdBy;
  }

  return otournament;
};

mongoose.model('Otournament', OtournamentSchema);
