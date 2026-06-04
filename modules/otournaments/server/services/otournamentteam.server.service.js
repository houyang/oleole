'use strict';

var Promise = require('promise'),
  path = require('path'),
  mongoose = require('mongoose'),
  Odivision = mongoose.model('Odivision'),
  Otmember = mongoose.model('Otmember'),
  OtournamentPlayer = mongoose.model('OtournamentPlayer'),
  config = require(path.resolve('./config/config')),
  mailer = require(path.resolve('./modules/core/server/services/mailer')),
  internalMessageSender = require(path.resolve('./modules/messages/server/services/internal-message-sender')),
  otournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
  otmemberCons = require(path.resolve('./modules/otmembers/server/models/otmember.server.constants'));

exports.addPlayer = function(req, user, validateMembership, checkIfAlreadyParticipating, saveTournamentTeam) {
  validateMembership = (typeof validateMembership !== 'undefined') ? validateMembership : false;
  checkIfAlreadyParticipating = (typeof checkIfAlreadyParticipating !== 'undefined') ? checkIfAlreadyParticipating : true;
  saveTournamentTeam = (typeof saveTournamentTeam !== 'undefined') ? validateMembership : true;

  var otmember;

  if (user instanceof Otmember) {
    otmember = user;
    user = otmember.user;
  }

  var p;

  if (req.odivision) {
    p = Promise.resolve(req.odivision);
  } else {
    p = Odivision.findById(req.otournamentTeam.division);
  }

  var otournamentPlayer;

  return p
    .then(function(odivision) {
      if (req.otournamentTeam.players.length >= odivision.teamPlayerMaxNum) {
        return Promise.reject('division_player_limit');
      }

      if (!validateMembership || otmember) {
        return true;
      }

      return Otmember.findOne({team: req.otournamentTeam.team, user: user, status: otmemberCons.STATUS_ACTIVE});
    }).then(function(exists) {
      if (!exists) {
        return Promise.reject('player_not_part_of_team');
      }

      if (!checkIfAlreadyParticipating) {
        return false;
      }

      // check if player is already part of the tournament
      return Promise.all([OtournamentPlayer.findOne({user: user, division: req.otournamentTeam.division}), exists]);
    }).then(function(exists) {
      if (exists[0]) {
        return Promise.reject('player_already_part_of_tournament');
      }

      // create OtournamentPlayer
      otournamentPlayer = new OtournamentPlayer({
        user: user,
        team: req.otournamentTeam.team,
        tournament: req.otournamentTeam.tournament,
        division: req.otournamentTeam.division,
        addedBy: req.user,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        gender: user.gender,
        displayName: user.displayName,
        idType: user.idType,
        idLast: user.idLast,
        birthday: user.birthday,
        imagePath: user.imagePath,
        isGuest: !(otmember instanceof Otmember || exists[1] instanceof Otmember)
      });
      if (otmember) {
        otournamentPlayer.jerseyNumber = otmember.jerseyNumber;
      }

      req.otournamentTeam.players.push(user);
      req.otournamentTeam.playersApprovalStatus = false;

      var promises = [otournamentPlayer.save()];
      if(saveTournamentTeam) promises.push(req.otournamentTeam.save());

      return Promise.all(promises);
    }).then(function() {
      var otournament = req.otournament || req.odivision.tournament;

      if (otournament.liabilityRelease !== otournamentCons.PLAYER_RELEASE &&
        otournament.insurancePolicy !== otournamentCons.INSURANCE_REQUIRED) {
        return ;
      }

      mailer.send(
        'subject.acceptTournamentLiability',
        path.resolve('modules/otournaments/server/templates/tournament-player-mail.server.view.html'),
        {
          playerLiability: otournament.liabilityRelease === otournamentCons.PLAYER_RELEASE,
          insurance: otournament.insurancePolicy === otournamentCons.INSURANCE_REQUIRED,
          otournamentTeam: req.otournamentTeam,
          baseUrl: config.app.site,
          liabilityAcceptUrl: 'tournament-participations/' + req.otournamentTeam._id + '/accept-liability?player',
          insuranceAcceptUrl: 'tournament-participations/' + req.otournamentTeam._id + '/accept-insurance?player'
        },
        user.email,
        {dualLang: false, language: user.language}
      );

      // Send invitation message (internal)
      return internalMessageSender.send(
        'otournament', // category
        'subject.acceptTournamentLiability', //subject
        path.resolve('modules/otournaments/server/templates/tournament-player-message.server.view.html'),
        {
          playerLiability: otournament.liabilityRelease === otournamentCons.PLAYER_RELEASE,
          insurance: otournament.insurancePolicy === otournamentCons.INSURANCE_REQUIRED,
          otournamentTeam: req.otournamentTeam,
          baseUrl: config.app.site,
          liabilityAcceptUrl: 'tournament-participations/' + req.otournamentTeam._id + '/accept-liability?player',
          insuranceAcceptUrl: 'tournament-participations/' + req.otournamentTeam._id + '/accept-insurance?player'
        },
        user, // sender
        {language: user.getLang(), otournament: req.otournamentTeam.tournament}
      );
    }).then(function() {
      return otournamentPlayer;
    });
};