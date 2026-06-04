'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  Promise = require('promise'),
  path = require('path'),
  defaultLocation = require(path.resolve('./modules/locations/server/plugins/default-location')),
  uniqueArrayElement = require(path.resolve('./modules/core/server/plugins/unique-array-elements')),
  uniqueCodeGenerator = require(path.resolve('./modules/core/server/plugins/unique-code-generator')),
  oteamCons = require(path.resolve('./modules/oteams/server/models/oteam.server.constants')),
  validate = require('mongoose-validator'),
  policy = require('../policies/oteams.server.policy'),
  uniqueValidator = require('mongoose-unique-validator'),
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  timestamps = require('mongoose-timestamp');

/**
 * Oteam Schema
 */
var OteamSchema = new Schema({
  name: {
    type: String,
    required: 'oteam.name.required',
    trim: true,
    validate: [
            validate({
              validator: 'isLength', 
              arguments: [0, 50]
            })
        ]
  },
  code: {
    type: String,
    unique: true,
    required: 'oteam.code.required',
    match: [/^[a-z0-9_\-]+$/, 'oteam.code.invalid'],
    trim: true,
    lowercase:true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [2, 64]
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
  lossGoalCount: {
    type: Number,
    default: 0
  },
  goalCount: {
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
  reviewCount: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    enum: oteamCons.TEAM_LEVELS,
    default: oteamCons.LEVEL_RECREATION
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
  address: {
    type: Schema.ObjectId,
    ref: 'Location'
  },
  club: {
    type: Schema.ObjectId,
    ref: 'Oclub'
  },
  captains: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  contactName: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  imagePath: {
    small: {type: String},
    medium: {type: String},
    large: {type: String}
  },
  managers: [{
    type: Schema.ObjectId,
    ref: 'User' 
  }],
  headCoach: {
    type: Schema.ObjectId,
    ref: 'User' 
  },
  coaches: [{
    type: Schema.ObjectId,
    ref: 'User' 
  }],
  createdBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  signupType: {
    type: String,
    default: oteamCons.OPEN_SIGNUP,
    enum: oteamCons.SIGNP_TYPES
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
  homeUniform: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 20]
      })
    ]
  },
  guestUniform: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 20]
      })
    ]
  },
  coverImageLinks: [{
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 500]
      })
    ]
  }],
  /**
   * Required if updated
   */
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  homeField: {
    type: Schema.ObjectId,
    ref: 'Ofield'
  },
  sponsors: [{
    type: Schema.ObjectId,
    ref: 'Sponsor'
  }],
  status: {
    type: String,
    enum: oteamCons.TEAM_STATUS,
    default: oteamCons.TEAM_ACTIVE
  },
  profileStatus: {
    type: String,
    enum: oteamCons.PROFILE_STATUS,
    default: oteamCons.PROFILE_CREATED
  }
});

OteamSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

/**
 * Pre process before save
 */
OteamSchema.pre('save', function(next) {
  if (this.imagePath.medium){
    if(!this.imagePath.small)
      this.imagePath.small = this.imagePath.medium;
    if(!this.imagePath.large)
      this.imagePath.large = this.imagePath.medium;
  } 
  else { 
     
    this.imagePath.small = 'img/teams/team_a48.jpg';
    this.imagePath.medium = 'img/teams/team_a96.jpg';
    this.imagePath.large = 'img/teams/team_a192.jpg';
     
  }
  this.increment();
  next();
});

OteamSchema.plugin(defaultLocation, {});
OteamSchema.plugin(uniqueCodeGenerator, {});
OteamSchema.plugin(uniqueArrayElement, {field: 'coaches'});
OteamSchema.plugin(uniqueArrayElement, {field: 'managers'});
OteamSchema.plugin(uniqueValidator, {message: 'team.{PATH}.unique'});

OteamSchema.methods.findPlayers = function() {
  var _this = this;

};

/**
 * Find possible not used username
 */
OteamSchema.statics.findUniqueCode = function (code, suffix, callback) {
  var _this = this;
  var possibleCode = code + (suffix || '');

  _this.findOne({
    code: possibleCode
  }, function (err, user) {
    if (!err) {
      if (!user) {
        callback(null,possibleCode);
      } else {
        return _this.findUniqueCode(code, (suffix || 0) + 1, callback);
      }
    } else {
      callback(err);
    }
  });
};

OteamSchema.statics.updateMemberCount = function(id, num) {
  var _this = this;
  return new Promise(function(fulfill, reject) {
    _this.findOneAndUpdate({_id: id}, {$inc: {memberCount: num}}, {new: true}, function(err, oteam) {
      if (err) {
        return reject(err);
      }
      return fulfill(oteam);

    });
  });
};


OteamSchema.methods.toResponseObject = function(req) {
  var oteam = this.toObject();

  if (!this.isSelected('createdBy') && !this.isSelected('managers')) {
    return oteam;
  }


  if (req && req.user) {
    oteam.isGranted = policy.isGranted(req, this);
  } else {
    oteam.isGranted = false;
  }

  if (!oteam.isGranted) {
    delete oteam.createdBy;
  }

  return oteam;
};


OteamSchema.plugin(deepPopulate);

mongoose.model('Oteam', OteamSchema);
