'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
  path = require('path'),
  middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
  errorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  mongoose = require('mongoose'),
  User = mongoose.model('User'),
  Oplayer = mongoose.model('Oplayer'),
  Oreferee = mongoose.model('Oreferee'),
  Ocoach = mongoose.model('Ocoach'),
  Promise = require('promise'),
  userCons = require(path.resolve('./modules/users/server/models/user.server.constants'));

exports.create = [
  middlewares.authentication,
  middlewares.requiredFields(['role']),
  function(req, res) {
    var role = req.body.role; 
    if (req.user.roles.indexOf(role) !== -1) {
      return res.status(400).send({message: 'User already has the role'});
    }

    //Only valid functionality roles allowed
    if (userCons.FUNC_ROLES.indexOf(role) === -1) {
      return res.status(400).send({message: 'Invalid role'});
    }
    var user = req.user;

    var updateUserRoles = function() {
      return new Promise(function(resolve, reject) {

        if (user.roles.indexOf(role) === -1) user.roles.push(role);

        if (req.body.default === true) user.defaultRole = role;
        user.save(function(err) {
          if (err) return reject(err);
          resolve();
        });
      });
    };

    var createAgent = function() {
      if (role !== userCons.ROLE_PLAYER && role !== userCons.ROLE_REFEREE && role !== userCons.ROLE_COACH) {
        return Promise.resolve();
      }

      return new Promise(function(resolve, reject) {
        var AgentModel;
        switch (role)
        {
          case userCons.ROLE_PLAYER:
            AgentModel = Oplayer;
            break;
          case userCons.ROLE_REFEREE:
            AgentModel = Oreferee;
            break;
          case userCons.ROLE_COACH:
            AgentModel = Ocoach;
            break;
        }

        AgentModel.findOne({user: req.user._id})
          .exec(function(err, agent) {
            if (err) return reject(err);

            if (agent) return resolve(agent);

            agent = new AgentModel({user: req.user});
            agent.save(function(err) {
              if (err) return reject(err);
              resolve(agent);
            });
          });
      });
    };

    Promise.all([updateUserRoles(), createAgent()])
      .then(function() {
        res.status(201).send({message: 'Role added successfully'});
      });
  }
];

exports.remove = [
  middlewares.authentication,
  function(req, res, next) {
    var user = req.user;
    if (user.roles.indexOf(req.params.role) === -1) {
      return res.status(404).send({message: 'Role does not exist'});
    }
    if (req.params.role === 'user') {
      return res.status(404).send({message: 'Invalid role'});
    }
    user.roles.pull(req.params.role);
    user.save(function(err) {
      if (err) return next(err);
      res.status(204).send();
    });
  }
];
