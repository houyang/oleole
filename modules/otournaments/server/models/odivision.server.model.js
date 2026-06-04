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
  tournamentPolicy = require('../policies/otournaments.server.policy'),
  timestamps = require('mongoose-timestamp');

/**
 * Odivision Schema
 */
var OdivisionSchema = new Schema({
  title: {
    type: String,
    default: 'Open',
    required: 'odivision.title.required',
    trim: true,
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
  genderCondition: {
    type: String,
    default: tournamentCons.GENDER_OPEN,
    enum: tournamentCons.GENDER_CONDITIONS
  },
  minDOB: {
    type: Date
  },
  maxDOB: {
    type: Date
  },
  maxTeamNum: {
    type: Number,
    default: 16
  }, 
  teamPlayerMaxNum: {
    type: Number,
    default: 21
  },
  registrationFee: {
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
  groups: [
    {
      type: String,
      validate: [
        validate({
          validator: 'isLength',
          arguments: [1, 1],
          message: 'division.groups.capital'
        }),
        validate({
          validator: function(val) {
            return val.match(/[A-Z]/);
          },
          message: 'division.groups.capital'
        })
      ]

    }
  ],
  scheduleType: {
    type: String,
    default: tournamentCons.TOURNAMENT_2ROUND_ROBIN,
    enum: tournamentCons.TOURNAMENT_TYPES
  },
  tournament: {
    type: Schema.ObjectId,
    ref: 'Otournament',
    required: true
  }
});

OdivisionSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

/**
 * Check for conditional required fields
 */
OdivisionSchema.pre('save', function(next) {
  this.increment();
  next();
});

OdivisionSchema.plugin(deepPopulate);

OdivisionSchema.methods.toResponseObject = function(req, otournament) {
  var odivision = this.toObject();

  if (!otournament) {
    if (req && req.otournament) {
      otournament = req.otournament;
    } else if (this.populated('tournament')) {
      otournament = this.tournament;
    } else {
      return odivision;
    }
  }

  if (!req.user) {
    odivision.isGranted = false;
  } else {
    odivision.isGranted = tournamentPolicy.isGranted(req, otournament);
  }
  return odivision;
};

mongoose.model('Odivision', OdivisionSchema);
