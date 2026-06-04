'use strict';

var mongoose = require('mongoose'),
    path = require('path'),
    Oclub = mongoose.model('Oclub'),
    userCons = require(path.resolve('./modules/users/server/models/user.server.constants')),
    documentUpdate = require(path.resolve('./modules/core/server/services/documentUpdate')),
    ProfileEvents = require(path.resolve('./modules/core/server/services/profile-events'));


/**
 * Player Count Count Update
 * Update player or coach when a player joins the club i.e. when an ocmember is accepted
 */
ProfileEvents.on('oleole.ocmember.accepted', function(ocmember, user) {
  if(ocmember.role === userCons.ROLE_PLAYER) {
    documentUpdate.updateStatistics(Oclub, {_id: ocmember.club}, 'playerCount', 1);
  }

  if(ocmember.role === userCons.ROLE_COACH) {
    documentUpdate.updateStatistics(Oclub, {_id: ocmember.club}, 'coachCount', 1);
  }
});

/**
 * Player Count Update
 * Update memberCount when a member is deactivated.
 */
ProfileEvents.on('oleole.ocmember.deactivated', function(ocmember, user) {
  if(ocmember.role === userCons.ROLE_PLAYER) {
    documentUpdate.updateStatistics(Oclub, {_id: ocmember.club}, 'playerCount', -1);
  }

  if(ocmember.role === userCons.ROLE_COACH) {
    documentUpdate.updateStatistics(Oclub, {_id: ocmember.club}, 'coachCount', -1);
  }




});

/**
 * Player Count Update
 * Update memberCount when a member is removed.
 */
ProfileEvents.on('oleole.ocmember.removed', function(ocmember, user) {
  if(ocmember.role === userCons.ROLE_PLAYER) {
    documentUpdate.updateStatistics(Oclub, {_id: ocmember.club}, 'playerCount', -1);
  }

  if(ocmember.role === userCons.ROLE_COACH) {
    documentUpdate.updateStatistics(Oclub, {_id: ocmember.club}, 'coachCount', -1);
  }
});

/**
 * Player Count Update
 * When a player joins a team already part of the club.
 */
ProfileEvents.on('oleole.otmember.accepted', function(otmember, user) {
  if(otmember.team && otmember.team.club) {
    documentUpdate.updateStatistics(Oclub, {_id: otmember.team.club}, 'playerCount', 1);
  }
});

/**
 * Player Count Update
 * When a team joins a club and the otmembers are added to ocmembers.
 */
ProfileEvents.on('oleole.oclub.membersAdded', function(oclub, members) {
  documentUpdate.updateStatistics(Oclub, {_id: oclub}, 'playerCount', members.length);

});

ProfileEvents.on('oleole.oclub.teamsAdded', function(oclub, teams) {
  documentUpdate.updateStatistics(Oclub, {_id: oclub}, 'teamCount', teams.length);
});

ProfileEvents.on('oleole.oclub.teamRemoved', function(oclub, team) {
  documentUpdate.updateStatistics(Oclub, {_id: oclub}, 'teamCount', -1);
});

