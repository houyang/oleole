'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  Promise = require('promise'),
  path = require('path'),
  defaultLocation = require(path.resolve('./modules/locations/server/plugins/default-location')),
  validate = require('mongoose-validator'),
  timestamps = require('mongoose-timestamp'),
  policy = require('../policies/oclubs.server.policy'),
  uniqueValidator = require('mongoose-unique-validator'),
  path = require('path'),
  oclubCons = require(path.resolve('./modules/oclubs/server/models/oclub.server.constants'));

/**
 * Oclub Schema
 */
var OclubSchema = new Schema({
  name: {
    type: String,
    unique: 'oclub.name.unique',
    required: 'oclub.name.required',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  code: {
    type: String,
    unique: true,
    required: 'club.code.required',
    match: [/^[a-zA-Z0-9_.\-@]+$/, 'club.code.invalid'],
    trim: true,
    lowercase:true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [3, 64]
      })
    ]
  },
  shortName: {
    type: String,
    default: '',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 20]
      })
    ]
  },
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
  teamCount: {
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
  reviewCount: {
    type: Number,
    default: 0
  },
  tieCount: {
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
  tournamentCount: {
    type: Number,
    default: 0
  },
  gameCount: {
    type: Number,
    default: 0
  },
  memberCount: {
    type: Number,
    default: 0
  },
  contactName: {
    type: String,
    default: '',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  score: {
    type: Number,
    default: 0
  },
  phone: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 20]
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
    accountName: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  }],
  website: {
    type: String
  },
  location: {
    type: Schema.ObjectId,
    ref: 'Location'
  },
  managers: [{
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  }],
  sponsors: [{
    type: Schema.ObjectId,
    ref: 'Sponsor'
  }],
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
  /**
   * Required if updated
   */
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  createdBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: oclubCons.CLUB_STATUS,
    default: oclubCons.STATUS_ACTIVE
  },
  profileStatus: {
    type: String,
    enum: oclubCons.PROFILE_STATUS,
    default: oclubCons.PROFILE_CREATED
  }
});

OclubSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

OclubSchema.plugin(uniqueValidator, {message: 'club.{PATH}.unique'});

/**
 * Find possible not used code
 */
OclubSchema.statics.findUniqueCode = function (code, suffix, callback) {
  var _this = this;
  var possibleCode = code + (suffix || '');

  _this.findOne({
    code: possibleCode
  }, function (err, club) {
    if (!err) {
      if (!club) {
        callback(null, possibleCode);
      } else {
        return _this.findUniqueCode(code, (suffix || 0) + 1, callback);
      }
    } else {
      callback(err);
    }
  });
};


OclubSchema.methods.toResponseObject = function(req) {
  var oclub = this.toObject();

  if (!this.isSelected('createdBy') && !this.isSelected('managers')) {
    return oclub;
  }


  if (req && req.user) {
    oclub.isGranted = policy.isGranted(req, this);
  } else {
    oclub.isGranted = false;
  }

  if (!oclub.isGranted) {
    delete oclub.managers;
    delete oclub.createdBy;
  }

  return oclub;
};

/**
 * Pre process before save
 */
OclubSchema.pre('save', function (next) {
  if (this.imagePath.medium){
    if(!this.imagePath.small)
      this.imagePath.small = this.imagePath.medium;
    if(!this.imagePath.large)
      this.imagePath.large = this.imagePath.medium;
  }
  else { 
    this.imagePath.small = 'img/clubs/club_a48.jpg';
    this.imagePath.medium = 'img/clubs/club_a96.jpg';
    this.imagePath.large = 'img/clubs/club_a192.jpg';
  }
  this.increment();
  next();
});

OclubSchema.plugin(defaultLocation, {});

mongoose.model('Oclub', OclubSchema);
