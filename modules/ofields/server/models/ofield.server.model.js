'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Promise = require('promise'),
    Schema = mongoose.Schema,
    fieldConstants = require('./ofield.server.constants'),
    validate = require('mongoose-validator'),
    timestamps = require('mongoose-timestamp');

/**
 * Ofield Schema
 */
var OfieldSchema = new Schema({
  name: {
    type: String,
    required: 'ofield.name.required',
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
  address: {
    type: Schema.ObjectId,
    ref: 'Location'
  },
  direction: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 500]
      })
    ]
  },
  mapUrl: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 500]
      })
    ]
  },
  length: {
    type: String 
  },
  width: {
    type: String 
  },
  grassType: {
    type: String,
    default: fieldConstants.GRASS_TYPE_G,
    enum: [fieldConstants.GRASS_TYPE_G,fieldConstants.GRASS_TYPE_T]
  },
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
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

OfieldSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
OfieldSchema.pre('save', function(next) {
  if (!this.owner){
    this.owner = this.createdBy;
  }
  if (this.imagePath.medium){
    if(!this.imagePath.small)
      this.imagePath.small = this.imagePath.medium;
    if(!this.imagePath.large)
      this.imagePath.large = this.imagePath.medium;
  }
  else { 
    if (this.grassTpe === fieldConstants.GRASS_TYPE_G) {
      this.imagePath.small = 'img/fields/field_a48.jpg';
      this.imagePath.medium = 'img/fields/field_a96.jpg';
      this.imagePath.large = 'img/fields/field_a192.jpg';
    }
    else {
      this.imagePath.small = 'img/fields/field_b48.jpg';
      this.imagePath.medium = 'img/fields/field_b96.jpg';
      this.imagePath.large = 'img/fields/field_b192.jpg';        
    }
  }
  this.increment();

  next();
});

mongoose.model('Ofield', OfieldSchema);