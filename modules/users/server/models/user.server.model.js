'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  Schema = mongoose.Schema,
  crypto = require('crypto'),
  Promise = require('promise'),
  path = require('path'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
  validate = require('mongoose-validator'),
  uniqueValidator = require('mongoose-unique-validator'),
  timestamps = require('mongoose-timestamp');

/**
 * A Validation function for local strategy properties
 */
var validateLocalStrategyProperty = function (property) {
  return ((this.provider !== 'local' && !this.updated) || (property && property.length));
};

/**
 * A Validation function for local strategy password
 */
var validateLocalStrategyPassword = function (password) {
  return (this.provider !== 'local' || (password && password.length > 6));
};

/**
 * User Schema
 */
var UserSchema = new Schema({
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
    lowercase:true,
    unique: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
    //validate: [validateLocalStrategyProperty, 'user.email.required'],
    //match: [/.+\@.+\..+/, 'user.email.invalid']
  },
  birthday: {
    type: Date
  },
  gender: {
    type: String,
    trim: true,
    default:'male',
    enum: ['male', 'female', 'other']
  }, 
  idType: {
    type: String,
    default: userCons.ID_TYPE_DRIVER_LICENSE,
    enum: userCons.ID_TYPES
  },
  idLast: {
    type: String,
    trim: true,
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 4]
            })
        ]
  },
  occupation: {
    type: String,
    enum: ['student', 'retired', 'freelance', 'farmer', 'worker', 'soldier', 'professional', 'sales', 'other']
  },
  company: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 250]
      })
    ]
  },
  position: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  education: {
    type: String,
    enum: ['k5', 'k8', 'k12', 'k14', 'ba', 'ma', 'phd']
  },
  phoneNumber: {
    type: String,
    trim: true
  },
  cellphone: {
    type: String,
    trim: true
  },
  /* For cellphone verification */
  claimedCellphone: {
    type: String,
    trim: true
  },
  cellphoneVerificationToken: {
    type: String
  },
  cellphoneVerificationTokenExpiry: {
    type: Date
  },
  wechatId: {
    type: String,
    trim: true
  },
  username: {
    type: String,
    unique: true,
    required: 'user.username.required',
    match: [/^[a-zA-Z0-9_.\-@]+$/, 'user.username.invalid'],
    trim: true,
    lowercase:true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [3, 64]
      })
    ]
  },
  password: {
    type: String,
    default: '',
    validate: [validateLocalStrategyPassword, 'user.password.length']
  },
  salt: {
    type: String
  },
  verificationKey: {
    type: String
  },
  provider: {
    type: String,
    default: 'local',
    enum: ['local', 'wechat', 'qq', 'facebook', 'google', 'twitter'],
    required: 'Provider is required'
  },
  providerData: {},
  additionalProvidersData: {},
  roles: {
    type: [{
      type: String,
      enum: userCons.USER_ROLES
    }],
    default: ['user']
  },
  defaultRole: {
    type: String,
    default: 'player',
    enum: userCons.USER_ROLES
  },
  status: {
    type: String,
    default: 'created',
    enum: ['created', 'active', 'verified', 'deactive']
  },
  address: {
    type: Schema.ObjectId,
    ref: 'Location'
  },
  onlineStatus: {
    type: String,
    enum: ['online', 'offline'],
    default: 'offline'
  },
  loginDate: {
    type: Date,
    default: Date.now
  },
  /* For reset password */
  resetPasswordToken: {
    type: String
  },
  resetPasswordExpires: {
    type: Date
  },
  /* For email verification */
  emailVerificationToken: {
    type: String
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  verificationTokenExpiry: {
    type: Date
  },
  claimedEmail: {
    type: String,
    trim: true,
    lowercase:true
  },
  /* For wechat verification */
  wechatVerificationToken: {
    type: String
  },
  wechatTokenExpireDate: {
    type: Date,
    default: Date.now
  },
  isWechatVerified: {
    type: Boolean,
    default: false
  },
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'zh']
  },
  height: {
    type: Number 
  },
  weight: {
    type: Number 
  },
  // If this is false, all notifications will be disabled by default
  allNotification: {
    type: Boolean,
    default: true
  },
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
  wizard: {
    status: {
      type: 'String',
      enum: ['pre', 'ongoing', 'post'],
      default: 'pre'
    },
    step: {
      type: Number,
      default: 1
    }
  }
  //ProfileImage: mongoose.model('Photo').schema
});

UserSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

UserSchema.plugin(uniqueValidator, {message: 'user.{PATH}.unique'});

/**
 * Hook a pre save method to hash the password
 */
UserSchema.pre('save', function (next) {
  if (this.password && this.isModified('password') && this.password.length > 6) {
    this.salt = new Buffer(crypto.randomBytes(16).toString('base64'), 'base64');
    this.password = this.hashPassword(this.password);
    if (this.imagePath.medium){
      if(!this.imagePath.small)
        this.imagePath.small = this.imagePath.medium;
      if(!this.imagePath.large)
        this.imagePath.large = this.imagePath.medium;
    }
    else{
      var letter = this.username.substring(0, 1).toLowerCase();
      if ((letter <= 'z') &&(letter >= 'a')){
        this.imagePath = {
          large: 'modules/users/img/default/256/' + letter + '.png',
          medium: 'modules/users/img/default/128/' + letter + '.png',
          small: 'modules/users/img/default/48/' + letter + '.png'
        };
      }
    }
  }
  this.increment();
  next();
});

/**
 * Create instance method for hashing a password
 */
UserSchema.methods.hashPassword = function (password) {
  if (this.salt && password) {
    return crypto.pbkdf2Sync(password, this.salt, 10000, 64).toString('base64');
  } else {
    return password;
  }
};

/**
 * Create instance method for authenticating user
 */
UserSchema.methods.authenticate = function (password) {
  return this.password === this.hashPassword(password);
};

/**
 * Find possible not used username
 */
UserSchema.statics.findUniqueUsername = function (username, suffix, callback) {
  var _this = this;
  var possibleUsername = username + (suffix || '');

  _this.findOne({
    username: possibleUsername
  }, function (err, user) {
    if (!err) {
      if (!user) {
        callback(possibleUsername);
      } else {
        return _this.findUniqueUsername(username, (suffix || 0) + 1, callback);
      }
    } else {
      callback(null);
    }
  });
};

UserSchema.methods.updateValues = function (set) {
  var _this = this;
  Object.keys(set).forEach(function (field) {
    _this[field] = set[field];
  });
  return new Promise(function (resolve, reject) {
    _this.model('User').update({_id: _this._id}, {$set: set}, function (err, affected, resp) {
      if (err) reject(err);
      else resolve([affected, resp]);
    });
  });
};
UserSchema.methods.getLang = function (defaultLang) {

  if (!defaultLang) defaultLang = 'zh';

  return this.language ? this.language : defaultLang;

};

UserSchema.methods.updateFields = function (fields) {
  var set = {};
  var _this = this;
  fields.forEach(function (field) {
    set[field] = _this[field];
  });
  return new Promise(function (resolve, reject) {
    _this.model('User').update({_id: _this._id}, {$set: set}, function (err, affected, resp) {
      if (err) reject(err);
      else resolve([affected, resp]);
    });
  });
};

UserSchema.methods.updateField = function (field, value) {
  if (typeof value !== 'undefined') {
    this[field] = value;
  }

  return this.updateFields([field]);
};

UserSchema.methods.setOnline = function () {
  return this.updateField('onlineStatus', 'online');
};

UserSchema.methods.setOffline = function () {
  return this.updateField('onlineStatus', 'offline');
};

/**
 *
 * Check if user is Referee
 */
UserSchema.methods.isReferee = function () {
  return (this.roles.indexOf(userCons.ROLE_REFEREE) !== -1);
};

/**
 *
 * Check if user is Player
 */
UserSchema.methods.isPlayer = function () {
  return (this.roles.indexOf(userCons.ROLE_PLAYER) !== -1);
};

/**
 *
 * Check if user is Coach
 */
UserSchema.methods.isCoach = function () {
  return (this.roles.indexOf(userCons.ROLE_COACH) !== -1);
};
/**
 *
 * Check if user is Director
 */
UserSchema.methods.isDirector = function () {
  return (this.roles.indexOf(userCons.ROLE_DIRECTOR) !== -1);
};

/**
 *
 * Check if user is Manager
 */
UserSchema.methods.isManager = function () {
  return (this.roles.indexOf(userCons.ROLE_MANAGER) !== -1);
};
/**
 *
 * Check if user is site operator
 */
UserSchema.methods.isSiteOperator = function () {
  return (this.roles.indexOf(userCons.ROLE_OPERATOR) !== -1);
};

/**
 *
 * Check if user is site admin
 */
UserSchema.methods.isSiteAdmin = function () {
  return (this.roles.indexOf(userCons.ROLE_ADMIN) !== -1);
};

/**
 *
 * Check if user is site admin or site operator
 */
UserSchema.methods.isBackendUser = function () {
  return this.isSiteOperator() || this.isSiteAdmin();
};

/**
 *
 * Check if user is Manager
 */
UserSchema.methods.setDefaultRole = function (defaultRole) {

  if (userCons.USER_ROLES.indexOf(defaultRole) !== -1) {
    this.defaultRole = defaultRole;
    
    return true;
  }
  return false;
};
/**
 *
 * Check if user has qq or wechat set
 */
UserSchema.methods.isSocialAccountSet = function () {
  if (this.provider && this.provider === 'local') {
    if (!this.additionalProvidersData)
      return false;

    return true;

  } else {
    return true;

  }
  return false;
};
/**
 *
 * Check if user has email set
 */
UserSchema.methods.isEmailSet = function () {
  return (this.email && this.isEmailVerified);
};
/**
 *
 * Check if user has profile image set
 */
UserSchema.methods.isAvtarSet = function () {
  return (this.imagePath && this.imagePath.medium.indexOf('modules/users/img/default/') < 0);
};

UserSchema.methods.hasDefaultRole = function (role) {
  return this.defaultRole === role;
};

UserSchema.methods.hasRole = function (role) {
  return this.roles.indexOf(role) > -1;
};

/**
 *
 * Get the user personal info completion %
 */
UserSchema.methods.getUserInfoCompletePert = function () {
  var userInfoPerc = 0;  
  userInfoPerc += (this.birthday ? 10 : 0) + (this.gender ? 10 : 0); 
  userInfoPerc += (this.phoneNumber ? 10 : 0) + (this.email ? 10 : 0); 
  userInfoPerc += (this.idType && this.idLast ? 20 : 0); 
  //userInfoPerc += (this.position ? 5 : 0) + (this.company ? 5 : 0); 
  
  userInfoPerc += ((this.address) ? 20 : 0); 
  // userInfoPerc += ((this.address && this.address.state && this.address.city) ? 10 : 0);
  // userInfoPerc += ((this.address && this.address.streetAddress && this.address.zipcode) ? 10 : 0);
  userInfoPerc += (this.education ? 10 : 0) + (this.occupation ? 10 : 0); 

  userInfoPerc = (userInfoPerc > 100 ? 100 : userInfoPerc);

  return userInfoPerc;
};
/**
 *
 * Get the user  account completion %
 */
UserSchema.methods.getAccountCompletePerc = function () {

  var accountCompletePerc = 0;

  accountCompletePerc += this.isSocialAccountSet() ? 20 : 0;
  accountCompletePerc += this.isAvtarSet() ? 20 : 0;
  accountCompletePerc += this.isEmailSet() ? 20 : 0;
  accountCompletePerc += this.getUserInfoCompletePert() * 0.4;

  accountCompletePerc = (accountCompletePerc > 100 ? 100 : accountCompletePerc);

  return accountCompletePerc;
};

/*
 * Prepare response object for the user model
 */
UserSchema.methods.toResponseObject = function () {
  var user = this.toObject();
  if (this.additionalProvidersData) {
    user.additionalProviders = Object.keys(this.additionalProvidersData);
  } else {
    user.additionalProviders = [];
  }

  delete user.password;
  delete user.salt;
  delete user.emailVerificationToken;
  delete user.resetPasswordExpires;
  delete user.resetPasswordToken;
  delete user.verificationKey;
  delete user.wechatVerificationToken;
  delete user.providerData;
  delete user.additionalProvidersData;
  delete user.__v;
  return user;
};

mongoose.model('User', UserSchema);
