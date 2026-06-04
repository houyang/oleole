'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema,
    Promise = require('promise'),
    path = require('path'),
    sponsorCons = require(path.resolve('./modules/sponsors/server/models/sponsor.server.constants')),
    defaultLocation = require(path.resolve('./modules/locations/server/plugins/default-location')),
    validate = require('mongoose-validator'),  
    deepPopulate = require('mongoose-deep-populate')(mongoose), 
    timestamps = require('mongoose-timestamp');

/**
 * Sponsor Schema
 */
var SponsorSchema = new Schema({
  name: {
    type: String,
    default: '',
    required: 'sponsor.name.required',
    trim: true,
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 100]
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
              arguments: [0, 50]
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
    type: String
  },
  url: {
    type: String,
    default: '',
    trim: true,
    validate: [
            validate({
              validator: 'isLength',
              arguments: [0, 400]
            })
        ]
  },
  clickCount: {
    type: Number,
    default: 0
  },
  viewCount: {
    type: Number,
    default: 0
  },
  phone: {
    type: String
  },
  email: {
    type: String
  },
  website: {
    type: String
  },
  address: {
    type: Schema.ObjectId,
    ref: 'Location'
  },
  contactName: {
    type: String
  },
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
  scopeType: {
    type: String,
    default: 'C',
    enum: ['S', 'C'] //Site, customer
  },
  createdBy: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  owners: [{
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  }],
  /**
   * Required if updated
   */
  updatedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    default: sponsorCons.STATUS_ACTIVE,
    enum: sponsorCons.SPONSOR_STATUS
  }
});
 
SponsorSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});
/**
 * Pre process before save
 */
SponsorSchema.pre('save', function(next) {
  if (this.imagePath.medium){
    if(!this.imagePath.small)
      this.imagePath.small = this.imagePath.medium;
    if(!this.imagePath.large)
      this.imagePath.large = this.imagePath.medium;
  }
  this.increment();
  next();
});

SponsorSchema.plugin(defaultLocation, {});

SponsorSchema.plugin(deepPopulate);

mongoose.model('Sponsor', SponsorSchema);
