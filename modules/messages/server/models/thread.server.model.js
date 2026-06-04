'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema,
    Promise = require('promise'),
    validate = require('mongoose-validator'),
    timestamps = require('mongoose-timestamp');

/**
 * Thread Schema
 */
var ThreadSchema = new Schema({
  subject: {
    type: String,
    required: 'Subject is required',
    trim: true,
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 50]
            })
        ]
  },
  // Message receivers
  // useful in personal messages
  receivers: [
        {
          type: Schema.ObjectId,
          ref: 'User'
        }
    ],
  category: {
    type: String,
    default: 'user',
    enum: ['oclub', 'otournament', 'user', 'oteam', 'ogame']
  },
  oclub: {
    type: Schema.ObjectId,
    ref: 'Oclub'
  },
  otournament: {
    type: Schema.ObjectId,
    ref: 'Otournament'
  },
  oteam: {
    type: Schema.ObjectId,
    ref: 'Oteam'
  },
  ogame: {
    type: Schema.ObjectId,
    ref: 'Ogame'
  },
  // User that created the thread
  createdBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  // Users who have viewed the messages of this thread
  // used to track if a thread is viewed
  // and to track the number of unread messages
  viewers: [
        {
          type: Schema.ObjectId,
          ref: 'User'
        }
    ],
  lastMessageSender: {
    type: Schema.ObjectId,
    ref: 'User'
  }
});

ThreadSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

ThreadSchema.methods.idEquals = function(var1, var2) {
  if (var1.constructor.name === 'model') var1 = var1._id;
  if (var2.constructor.name === 'model') var2 = var2._id;
  return String(var1) === String(var2);
};
ThreadSchema.methods.isViewed = function(user) {
  var self = this;
  return self.viewers.some(function(viewer) {  
    return self.idEquals(user, viewer);
     
  });
};

/**
 * Prepare response object for the thread model
 */
ThreadSchema.methods.toResponseObject = function(user) {
  var thread = this.toObject();
  if (typeof user !== 'undefined') {
    thread.isViewed = this.isViewed(user);
  }
  delete thread.viewers;
  return thread;
};
ThreadSchema.statics.search = function (user, type, unread) {
  var q = this.find();
  // can't resolve query from promise  because query itself is a promise
  // so we resolve queryObject instead
  var queryObject = {query: q};

  if (unread) {
    q.ne('viewers', user._id);
  }
 
  if(type === 'sent') {
    q.where('createdBy', user._id);
  } 
  else {
    if (type === 'received') {
      q.ne('createdBy', user._id);
    }
 
    q.or([
        {createdBy: user._id},
        {receivers: user._id}
    ]); 
            
  }

  return Promise.resolve(queryObject);
};
ThreadSchema.pre('save', function(next) {
  this.increment();
  next();
});

ThreadSchema.methods.updateViewers = function() {
  var _this = this;
  return new Promise(function(resolve, reject) {
    _this.model('Thread').update({_id: _this._id}, {$set: {viewers: _this.viewers}}, function(err, affected, resp) {
      if (err) reject(err);
      else resolve([affected, resp]);
    });
  });
};

ThreadSchema.methods.resetViewers = function(defaultViewer) {
  this.viewers = [];
  if (defaultViewer && typeof defaultViewer !== 'undefined') {
    this.viewers.push(defaultViewer);
  }
  return this.updateViewers();
};

ThreadSchema.path('receivers').validate(function(receivers) {
  return this.category !== 'user' || receivers.length;
}, 'thread.receivers.required');

mongoose.model('Thread', ThreadSchema);
