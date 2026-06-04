'use strict';

// Authentication service for user variables
angular.module('users').factory('Authentication', ['$location',
  function ($location) {
    var _this = this,
        ROLES = {
          ROLE_USER: 'user',
          ROLE_PLAYER: 'player',
          ROLE_REFEREE: 'referee',
          ROLE_COACH: 'coach',
          ROLE_MANAGER: 'manager',
          ROLE_DIRECTOR: 'director',
          ROLE_ADMIN: 'admin',
          ROLE_OPERATOR: 'operator'
        },
        TENANT_TYPES = {
          TOURNAMENT: 'tournament',
          CLUB: 'club',
          TEAM: 'team' 
        };

    _this._data = {
      user: window.user,
      otournament: window.otournament,
      oteam: window.oteam,
      oclub: window.oclub,
      tenantType: window.otournament?'tournament':(window.oclub? 'club':(window.oteam?'team':'')),
      getFuncRoles: function () {
        return [
          ROLES.ROLE_PLAYER,
          ROLES.ROLE_REFEREE,
          ROLES.ROLE_COACH,
          ROLES.ROLE_MANAGER,
          ROLES.ROLE_DIRECTOR
        ];
      },
      getTenantType: function() {  
        return _this._data.tenantType;
      },
      getTenant: function() {  
        switch(_this._data.tenantType) {
          
          case TENANT_TYPES.TOURNAMENT:
            return _this._data.otournament;
          case TENANT_TYPES.CLUB:
            return _this._data.oclub;
          case TENANT_TYPES.TEAM:
            return _this._data.oteam;
            
        }
        return null;
      }, 
      getTenantId: function() {  
        var tenant = _this._data.getTenant();
        if (!tenant) return tenant._id;
        return null;
      },
      getFuncRoleAndNames: function () {
        return [
          {name: ROLES.ROLE_PLAYER, value: ROLES.ROLE_PLAYER},
          {name: ROLES.ROLE_REFEREE, value: ROLES.ROLE_REFEREE},
          {name: ROLES.ROLE_COACH, value: ROLES.ROLE_COACH},
          {name: ROLES.ROLE_MANAGER, value: ROLES.ROLE_MANAGER},
          {name: ROLES.ROLE_DIRECTOR, value: ROLES.ROLE_DIRECTOR}
        ];
      },
      hasValidUser: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        return true;
      },
      isSameUser: function(user1, user2) { 
        if (user1._id) user1 = user1._id;
        if (user2._id) user2 = user2._id; 
        return user1 === user2;
      },
      isTeamManager: function(oteam) { 
        if (!oteam || !oteam.managers)
          return false; 
        
        return oteam.managers.some(function(manager) { 
          return _this._data.isSameUser(_this._data.user, manager);
        });
      },
      isclubManager: function(oclub) {
        if (!oclub || !oclub.managers)
          return false;
        return oclub.managers.some(function(manager) {
          return _this._data.isSameUser(_this._data.user, manager);
        });
      },
      isTournamentDirector: function(otournament) {
        if (!otournament || !otournament.directors)
          return false;
        return otournament.directors.some(function(director) {
          return _this._data.isSameUser(_this._data.user, director);
        });
      },
      /**
       * Is Player
       * @returns {boolean}
       */
      isPlayer: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_PLAYER) !== -1) {
          return true;
        }
        return false;
      },
      /**
       * Is Coach
       * @returns {boolean}
       */
      isCoach: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_COACH) !== -1) {
          return true;
        }
        return false;
      },
      /**
       * Is Referee
       * @returns {boolean}
       */
      isReferee: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_REFEREE) !== -1) {
          return true;
        }
        return false;
      },
      /**
       * Is manager
       * @returns {boolean}
       */
      isManager: function () {

        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_MANAGER) !== -1) {
          return true;
        }
        return false;
      },
      
      /**
       * Is Director
       * @returns {boolean}
       */
      isDirector: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_DIRECTOR) !== -1) {
          return true;
        }
        return false;
      },
      /**
       * Is site operator
       * @returns {boolean}
       */
      isSiteOperator: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_OPERATOR) !== -1) {
          return true;
        }
        return false;
      },
      /**
       * Is site admin
       * @returns {boolean}
       */
      isSiteAdmin: function () {
        if (!_this._data.user || !_this._data.user.roles) {
          return false;
        }
        if (_this._data.user.roles.indexOf(ROLES.ROLE_ADMIN) !== -1) {
          return true;
        }
        return false;
      },
      isOnly: function (role) {
        if (_this._data.user.roles.indexOf(role) !== -1 && _this._data.user.roles.length === 2) {
          return true;
        }
        return false;
      }

    };

    return _this._data;
  }
]);
