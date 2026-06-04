'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    path = require('path'),
    Schema = mongoose.Schema,
    timestamps = require('mongoose-timestamp'),
    validate = require('mongoose-validator'),
    edocCons = require(path.resolve('./modules/edocs/server/models/edoc.server.constants'));

/**
 * Edoc Schema
 */
var EdocSchema = new Schema({
  title: {
    type: String,
    default: '',
    required: 'edoc.title.required',
    trim: true,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  },
  summary: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
      })
    ]
  },
  content: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 4000]
      })
    ]
  },
  contentPath: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 200]
      })
    ]
  },
  serviceType: {
    type: String,
    default: 'S00',
    enum: ['S00', 'S01', 'S02', 'S03']
  },
  category: {
    type: String,
    default: edocCons.CATEGORY_DOC,
    enum: edocCons.EDOC_CATEGORIES
  },
  contentType: {
    type: String,
    default: edocCons.CONTENT_DOC,
    enum: edocCons.CONTENT_TYPES
  },
  source: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  sourceType: {
    type: String,
    default: edocCons.SOURCE_INTERNAL,
    enum: edocCons.SOURCE_TYPES
  },
  tags: [{
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 100]
      })
    ]
  }],
  author: {
    type: String,
    validate: [
      validate({
        validator: 'isLength',
        arguments: [0, 50]
      })
    ]
  },
  status: {
    type: String,
    default: edocCons.STATUS_DRAFT,
    enum: edocCons.EDOC_STATUS
  },
  ranking: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  imagePath: {
    small: String,
    medium: String,
    large: String
  },
  addedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  modifiedBy: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  publisherType:{
    type:String,
    default: edocCons.PUBLISHER_SITE,
    enum: edocCons.PUBLISHER_TYPES
  },
  club: {
    type: Schema.ObjectId,
    ref: 'Oclub'
  },
  tournament: {
    type: Schema.ObjectId,
    ref: 'Otournament'
  },
  team: {
    type: Schema.ObjectId,
    ref: 'Oteam'
  }
});

EdocSchema.plugin(timestamps, {
  createdAt: 'createdDate',
  updatedAt: 'updatedDate'
});

EdocSchema.pre('validate', function(next) {
  this.increment();
  if (this.imagePath.medium){
    if(!this.imagePath.small)
      this.imagePath.small = this.imagePath.medium;
    if(!this.imagePath.large)
      this.imagePath.large = this.imagePath.medium;
  }
  if (this.sourceType === 'internal' && !this.content) {
    next(Error('edoc.content.required'));
  } else if (this.sourceType === 'external' && !this.contentPath) {
    next(Error('edoc.contentPath.required'));
  } else {
    next();
  }
});

mongoose.model('Edoc', EdocSchema);
