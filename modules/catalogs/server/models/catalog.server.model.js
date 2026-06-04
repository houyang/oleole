'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;

/**
 * Catalog Schema
 */
var CatalogSchema = new Schema({
  code: {
    type: String,
    unique: true,
    default: '',
    required: 'Please fill Catalog code',
    trim: true
  },
  group: {
    type: String
  },
  parent: {
    type: String
  },
  status: {
    type: String,
    default: 'a',
    enum: ['a', 'd']
  }
});

mongoose.model('Catalog', CatalogSchema);
