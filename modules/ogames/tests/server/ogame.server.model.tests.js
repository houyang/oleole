'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  User = mongoose.model('User'),
  Oteam = mongoose.model('Oteam'),
  Ogame = mongoose.model('Ogame'),
  Otournament = mongoose.model('Otournament'),
  Odivision = mongoose.model('Odivision'),
  path = require('path'),
  testData = require(path.resolve('./data/tests/user-data.json'));

/**
 * Globals
 */
var user, homeTeam, guestTeam, ogame;

describe('Ogame Model Unit Tests', function() {
  beforeEach(function () {
    user = new User(testData.user);

    homeTeam = new Oteam({
      name: 'Oteam test 1',
      createdBy: user
    });
    guestTeam = new Oteam({
      name: 'Oteam test 2',
      createdBy: user
    });

    ogame = new Ogame({
      title: 'LIV vs MAN',
      description: 'LIV vs MAN',
      homeTeam: homeTeam,
      guestTeam: guestTeam,
      referees: [],
      signinType: 'Y',
      formation: {
        homeTeam: '4-4-2'
      },
      owner: user,
      createdBy: user
    });

    return Promise.all([Oteam.remove(), Ogame.remove(), User.remove()])
      .then(function() {
        return user.save();
      }).then(function() {
        return Promise.all([homeTeam.save(), guestTeam.save()]);
      });
  });

  describe('Method Save', function () {
    it('should be able to save without problems', function () {
      return ogame.save();
    });

    it('should return okay if no group in division', function () {
      var otournament = new Otournament({title: 'Test tournament game model', createdBy: user});
      var odivision = new Odivision({title: 'Test Division game model', tournament: otournament, groups: [], createdBy: user});
      return otournament.save()
        .then(function () {
          return odivision.save();
        }).then(function () {
          ogame.division = odivision;
          return ogame.save();
        })
    });

    it('should not return error if groups in division and group is empty', function () {
      var otournament = new Otournament({title: 'Test tournament game model', createdBy: user});
      var odivision = new Odivision({title: 'Test Division game model', tournament: otournament, groups: ['A'], createdBy: user});
      return otournament.save()
        .then(function () {
          odivision.tournament = otournament;
          return odivision.save();
        }).then(function () {
          ogame.division = odivision;
          return ogame.save();
        }).then(function() {
          
          //return Promise.reject(new Error('Test Failed!'));
        }, function (err) {
          should.exist(err);
          //Object.keys(err.errors).length.should.be.exactly(1);
          //err.errors.should.have.property('group');
          return Promise.reject(new Error('Test Failed!'));
        });
    });    

    it('should return error when tournament formation is invalid', function() {
      return Promise.all(['4-a-2', ['4-6'], ['5-5-1']].map(function(formation) {
        ogame.formation.guestTeam = formation;
        return Promise.resolve(ogame.save())
          .then(function() {
            // if ogame is saved, the test is failed
            // because ogame should not be saved
            return Promise.reject(new Error('Test Failed!'));
          }, function (err) {
            should.exist(err);
            Object.keys(err.errors).length.should.be.exactly(1);
            err.errors.should.have.property('formation.guestTeam');
          });
      }));
    });
  });
});
