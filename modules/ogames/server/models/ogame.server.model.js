'use strict';


/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
  _ = require('lodash'),
  Promise = require('promise'),
  Schema = mongoose.Schema,
  deepPopulate = require('mongoose-deep-populate')(mongoose),
  validate = require('mongoose-validator'),
  timestamps = require('mongoose-timestamp'),
  path = require('path'),
  utils = require(path.resolve('./modules/core/server/controllers/utils')),
  policy,
  formationValidator = require('../services/formation.validator'),
  ogameCons = require(path.resolve('./modules/ogames/server/models/ogame.server.constants'));

/**
 * Ogame Schema
 */
var OgameSchema = new Schema({
  title: {
    type: String,
    required: 'ogame.title.required',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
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
  homeTeam: {
    type: Schema.ObjectId,
    ref: 'Oteam'
  },
  guestTeam: {
    type: Schema.ObjectId,
    ref: 'Oteam'
  },
  homeTeamScore: {
    type: Number,
    default: 0
  },
  guestTeamScore: {
    type: Number,
    default: 0
  },
  homeTeamPoint: {
    type: Number,
    default: 0
  },
  guestTeamPoint: {
    type: Number,
    default: 0
  },
  startDate: {
    type: Date
  },
  gameLength: {
    type: Number,
    default: 90
  },
  startedDate: {
    type: Date
  },
  endedDate: {
    type: Date
  },
  scope: {
    type: String,
    enum: ogameCons.GAME_SCOPES,
    default: ogameCons.SCOPE_TEAM
  },
  gameType: {
    type: String,
    enum: ogameCons.GAME_TYPES,
    default: ogameCons.TYPE_PICKUP
  },
  goalRecords: [{
    team: {
      type: String,
      enum: ogameCons.GAME_TEAMS,
      required: true
    },
    player: {
      type: Schema.ObjectId,
      ref: 'User',
      required: true
    },
    assistedBy: {
      type: Schema.ObjectId,
      ref: 'User'
    },
    // time in which goal was scored
    time: Number
  }],
  redRecords: [{
    team: {
      type: String,
      enum: ogameCons.GAME_TEAMS,
      required: true
    },
    player: {
      type: Schema.ObjectId,
      ref: 'User',
      required: true
    },
    // time in which red card was given
    time: Number
  }],
  yellowRecords: [{
    team: {
      type: String,
      enum: ogameCons.GAME_TEAMS,
      required: true
    },
    player: {
      type: Schema.ObjectId,
      ref: 'User',
      required: true
    },
    // time in which yellow card was given
    time: Number
  }],
  // starting 11
  startingTeam: {
    // starting 11 of home team
    homeTeam: [{
      type: Schema.ObjectId,
      ref: 'User'
    }],
    // starting 11 of guest team
    guestTeam: [{
      type: Schema.ObjectId,
      ref: 'User'
    }]
  },
  substitutions: {
    homeTeam: [{
      replaced: {
        type: Schema.ObjectId,
        ref: 'User',
        required: true
      },
      replacedBy: {
        type: Schema.ObjectId,
        ref: 'User',
        required: true
      },
      // time in which substitution was done
      time: Number
    }],
    guestTeam: [{
      replaced: {
        type: Schema.ObjectId,
        ref: 'User',
        required: true
      },
      replacedBy: {
        type: Schema.ObjectId,
        ref: 'User',
        required: true
      },
      // time in which substitution was done
      time: Number
    }]
  },
  scheduleMinutes: {
    type: Number,
    default: 90
  },
  applySuddenDeath: {
    type: Boolean,
    default: false
  },
  applyOvertime: {
    type: Boolean,
    default: false
  },
  actualMinutes: {
    type: Number,
    default: 90
  },
  htSignups: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  htCheckins: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  gtSignups: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  gtCheckins: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  // players of home team
  htPlayers: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  // players of guest team
  gtPlayers: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  formation: {
    homeTeam: {
      required: false,
      type: String,
      validate: formationValidator
    },
    guestTeam: {
      required: false,
      type: String,
      validate: formationValidator
    }
  },
  starters: {
    // starters of home team
    homeTeam: [{
      type: Schema.ObjectId,
      ref: 'User'
    }],
    // starters of guest team
    guestTeam: [{
      type: Schema.ObjectId,
      ref: 'User'
    }]
  },
  comments: {
    homeTeam: [{
      time: {
        type: Number,
        required: true
      },
      comment: {
        type: String,
        required: true
      }
    }],
    guestTeam: [{
      time: {
        type: Number,
        required: true
      },
      comment: {
        type: String,
        required: true
      }
    }]
  },
  gameComments: [{
    time: {
      type: Number,
      required: true
    },
    comment: {
      type: String,
      required: true
    }
  }],
  imagePath: [{
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  }],
  status: {
    type: String,
    enum: ogameCons.GAME_STATUS,
    default: ogameCons.GAME_SCHEDULED
  }, 
  fieldId: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 25]
      })
    ]
  },
  /**
   * Required if ogame is for Otournament
   */
  tournament: {
    type: Schema.ObjectId,
    ref: 'Otournament'
  },
  /**
   * Required if it is Otournament game
   */
  division: {
    type: Schema.ObjectId,
    ref: 'Odivision'
  },
  signinType: {
    type: String,
    enum: ogameCons.GAME_SIGNUP,
    default: ogameCons.SIGNUP_NO
  },
  checkinType: {
    type: String,
    enum: ogameCons.GAME_CHECKIN,
    default: ogameCons.CHECKIN_NO
  },
  field: {
    type: Schema.ObjectId,
    ref: 'Ofield'
    //  required: true
  },
  referees: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  gameRound: {
      type: String,
      enum: ogameCons.GAME_ROUNDS
    },
  group: {
    type: String,
    validate: [
      validate({
        validator: function(group) {
          return !group ||( this.division.groups && this.division.groups.indexOf(group) > -1);
        },
        message: 'ogame.group.notexists'
      })
    ]
  },  
  htCoaches: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  gtCoaches: [{
    type: Schema.ObjectId,
    ref: 'User'
  }],
  sponsors: [{
    type: Schema.ObjectId,
    ref: 'Sponsor'
  }],
  owner: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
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

OgameSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

OgameSchema.plugin(deepPopulate);

OgameSchema.pre('save', function (next) {
  this.increment();
  if (!this.owner ){
    this.owner = this.createdBy;
  }
  if(!this.group)
    this.group = null;

  next();
});

OgameSchema.methods.has = function(field, target) {
  return this[field].some(function(item) {
    return utils.equals(item, target);
  });
};

OgameSchema.methods.removeFromArray = function(field, target) {
  var _this = this;
  _this[field].some(function(item, index) {
    if (!utils.equals(item, target)) return false;

    _this[field].splice(index, 1);
    // break loop by return true
    return true;
  });
};

OgameSchema.methods.toResponseObject = function(req, checkGrant) {
  var ogame = this.toObject(), _this = this;
  if (typeof checkGrant === 'undefined') {
    checkGrant = true;
  }


  var lookup = {homeTeam: {}, guestTeam: {}};
  for (var i = 0; i < ogame.htPlayers.length; i++) {
    lookup.homeTeam[ogame.htPlayers[i]._id] = ogame.htPlayers[i];
  }
  for (i = 0; i < ogame.gtPlayers.length; i++) {
    lookup.guestTeam[ogame.gtPlayers[i]._id] = ogame.gtPlayers[i];
  }
  
  ['homeTeam', 'guestTeam'].forEach(function(team) {
    ogame.substitutions[team].forEach(function(substitution) {
      substitution.replacedBy = lookup[team][substitution.replacedBy._id ||substitution.replacedBy];
      substitution.replaced = lookup[team][substitution.replaced._id||substitution.replaced];
    });

    if (!_this.isSelected('startingTeam')) {
      return;
    }

    _this.startingTeam[team].forEach(function(player, index) {
      if (player instanceof mongoose.Types.ObjectId) {
        ogame.startingTeam[team][index] = lookup[team][String(player)];
      }
    });

  });

  if (req.user && checkGrant) {
    if (!policy) policy = require('../policies/ogames.server.policy');
    return Promise.resolve(policy.isGranted(req, this))
      .then(function(isGranted) {
        ogame.isGranted = isGranted;
        return ogame;
      });
  }

  ogame.isGranted = false;

  return ogame;
};

mongoose.model('Ogame', OgameSchema);
