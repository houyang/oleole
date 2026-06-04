'use strict';

// Ocmembers controller
angular.module('ocmembers').controller('OcmembersController', ['$scope', '$state', '$rootScope', '$window', '$http', '$stateParams', '$translate', '$location', 'Authentication', 'Ocmembers', 'Oplayers', 'PlayerConstants', 'Users', 'OcmemberService', 'OcmemberConstants', 'Oclubs', 'CoreService',
    function($scope, $state, $rootScope, $window, $http, $stateParams, $translate, $location, Authentication, Ocmembers, Oplayers, PlayerConstants, Users, OcmemberService, OcmemberConstants, Oclubs, CoreService) {
      $scope.authentication = Authentication;
      $scope.playerPositions = PlayerConstants.playerPositions;
      $scope.OcmemberConstants = OcmemberConstants;
      $scope.statuses = OcmemberConstants.statusDisplay;
      $scope.CoreService = CoreService;
      $scope.isClubManager = false;
      $scope.modelOptions = {
        updateOn: 'blur'
      };

      $scope.MEMBER_ROLES = [
        {name: 'Player', code: 'player'},
        {name: 'Coach', code: 'coach'},
        {name: 'Manager', code: 'manager'}
      ];
    
      var _checkClubManager = function () { 
      if (!$scope.oclub || !$scope.oclub.managers)
        return false;
      var isManager = $scope.oclub.managers.some(function(manager) {  
        return manager === Authentication.user._id || manager._id === Authentication.user._id;
      }); 
      return isManager;
    };
    
      var loadClub = function (callback) {
      var onClubLoad = function (oclub) {
        $scope.oclub = oclub;
        $scope.isClubManager = _checkClubManager(); 
        
        $scope.sponsors = $scope.oclub.sponsors;
        if (callback)
        callback(oclub);
      };
      if ($stateParams.clubId) { 
        Oclubs.get({clubId: $stateParams.clubId}, onClubLoad);
      }
    };
     
      $scope.addMemeber = function(isValid) {

        $scope.result = null;
        if (!isValid) {
          $scope.errMsg = 'invalidData';
          return;
        }

        $http.post('/api/users', {targetType: 'club', target: $scope.oclub._id, users: [$scope.credentials]})
                .then(function(response) {
                  $scope.result = response.data[0];
                  if ($scope.result.valid) {
                    $scope.credentials = {};
                  }
                });
      };
      $scope.initInvite = function () {
        loadClub();
        $scope.users = {};
        $scope.users.list = [];
        $scope.users.selectedList = [];
        $scope.invitation = {inviteLanguage:Authentication.user.language};
        $scope.inviteBy = 'message';
        

      };
      $scope.clubMembers = function () { 
        $scope.clubId = $stateParams.clubId;
        var q = {clubId: $scope.clubId};
        $scope.pagination = {
          currentPage: 1,
          pageChanged: function () { 
            q.page = $scope.pagination.currentPage;
            OcmemberService.clubPlayers.query(q, function(result){
                $scope.pagination.perPage = result.limit;
                $scope.pagination.totalItems = result.total;
                $scope.ocmembers = result.data;
                if ($scope.ocmembers && $scope.ocmembers.length > 0){
                  $scope.oclub = $scope.ocmembers[0].club;
                  
                  $scope.isClubManager = _checkClubManager(); 
                }
                else {
                  loadClub();
                }
              }, function(err) {
                $scope.error = err.data.message;
              });
          }
        };

        $scope.pagination.pageChanged();

        Oclubs.get({clubId: $stateParams.clubId}, function(oclub) {
          $scope.oclub = oclub;
        });
      };

      $scope.inviteUserByMessage = function() {
        if (!$scope.users.selectedUser) {
          $scope.error = $translate.instant('select_user');
          return;
        }
        OcmemberService.inviteUser($stateParams.clubId, $scope.users.selectedUser._id)
          .then(function(response) { 
            $scope.msg = response.data.message;
            $scope.error = null;
          }, function(response) {
            $scope.error = response.data.message;
            $scope.msg = null;
          });
      };

      $scope.searchUsers = function (text) {
        if (!text) {
          return;
        }
        Users.query({keywords: text}, function (list) {
          $scope.users.list = list.data;
        });
      };

      $scope.inviteUserByEmail = function() {
        if (!$scope.invitation.inviteEmail){
          $scope.error = $translate.instant('deEmailInvitee') ;
          return;
        }

        OcmemberService.inviteEmail($stateParams.clubId, $scope.invitation.inviteEmail)
          .then(function(response) {
            $scope.msg = response.data.message;
            $scope.error = null;
          }, function(response) {
            $scope.error = response.data.message;
            $scope.msg = null;
          });
      };

      $scope.remove = function(otmember, index) {
        Ocmembers.remove({ ocmemberId: otmember._id }, function() {
          $scope.ocmembers.splice(index, 1);
        });
      };

      $scope.loadEditForm = function() {
        if ($stateParams.ocmemberId) { 
          Ocmembers.get({ocmemberId: $stateParams.ocmemberId}, function (otemember) {
            $scope.member = otemember;
          });
        }
      };

      $scope.updateMember = function () {
        if(!$scope.member) {
          $scope.error = 'noMemberLoaded';
        }
        $scope.member.$update(function () {
          $state.go('oclubs.managedMembers', {clubId: $scope.member.club._id});
        }, function (errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      };

      $scope.inviteMember = function(otmember) {
        OcmemberService.inviteUser($stateParams.clubId, otmember.user._id)
          .then(function(response) {
            $scope.msg = response.data.message;
            $scope.error = null;
          }, function(response) {
            $scope.error = response.data.message;
            $scope.msg = null;
          });
      };

      $scope.approve = function(otmember, index) {
        OcmemberService.acceptApplication(otmember._id)
          .then(function(response) {
            $scope.ocmembers[index] = response.data;
          });
      };

      $scope.cancel = function (){
        window.history.back();
      };
    }
]);
