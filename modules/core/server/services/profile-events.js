'use strict';
var EventEmitter = require('events').EventEmitter,
    util = require('util');

var ProfileEvents = (function() {

  /**
   * Profile Types
   * @type {string[]}
   */
  var resourceTypes = [
    'user',
    'location',
    'ocoach',
    'oplayer',
    'ofield',
    'sponsor',
    'oclub',
    'oteam',
    'otournament',
    'odivision',
    'otournamentteam',
    'oreferee',
    'ogame',
    'otmember',
    'ocmember',
    'thread',
    'message',
    'photos',
    'review',
    'edoc',
    'wechat'
  ];

  /**
   * Action Types
   * @type {string[]}
   */
  var actions = [
      'created',
      'updated',
      'deleted',
      'searched',
      'read'
  ];

  /**
   * Has Resource
   * @param resourceType
   * @returns {boolean}
   */
  var hasResource = function(resourceType) {
    if (resourceTypes.indexOf(resourceType) !== -1) {
      return true;
    }
    return false;
  };

  function ProfileEvents() {
    EventEmitter.call(this);
  }

  /**
   * Inherit the EventEmitter
   */
  util.inherits(ProfileEvents, EventEmitter);

  /**
   * Action performed on profiles: created/updated/deleted/searched
   * @param resourceType
   * @param profile
   * @param options
   */
  ProfileEvents.prototype.actionPerformed = function(resourceType, action, profile) {

    if (!resourceType) {
      throw new Error('Please provide resource Type');
    }

    if (!action) {
      throw new Error('Please provide action Type');
    }

    if (typeof profile !== 'object') {
      throw new Error('Profile should be and object');
    }

    var eventOptions = Array.prototype.slice.call(arguments, 0);
    eventOptions.splice(0,1);

    if (!hasResource(resourceType)) {
      throw new Error('No such resource type: ' + resourceType);
    }

    var eventName = 'oleole.' + resourceType + '.' + action;
    eventOptions[0] = eventName;

    this.emit.apply(this,eventOptions);
  };

  return ProfileEvents;
})();

module.exports = new ProfileEvents();
