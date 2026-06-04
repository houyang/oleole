'use strict';

// Otmembers controller
angular.module('otmembers').controller('OtmembersController', ['$scope', '$state', '$rootScope', '$window', '$http', '$stateParams', '$translate', '$location', 'Authentication', 'Otmembers', 'Oplayers', 'PlayerConstants', 'Users', 'OtmemberService', 'OtmemberConstants', 'Oteams', 'CoreService',
    function($scope, $state, $rootScope, $window, $http, $stateParams, $translate, $location, Authentication, Otmembers, Oplayers, PlayerConstants, Users, OtmemberService, OtmemberConstants, Oteams, CoreService) {
      $scope.authentication = Authentication;
      $scope.playerPositions = PlayerConstants.playerPositions;
      $scope.OtmemberConstants = OtmemberConstants;
      $scope.statuses = OtmemberConstants.statusDisplay;
      $scope.CoreService = CoreService;
      $scope.isTeamManager = false;
      $scope.modelOptions = {
        updateOn: 'blur'
      };
      $scope.viewMode = 'grid';
      $scope.sortType = 'jerseyNumber';  
      $scope.sortReverse = false;   
      $scope.filterKeyword = '';  
    
      $scope.PLAYER_POSITIONS = [
        {name: 'Goal Keeper', code: 'G'},
        {name: 'Defender', code: 'D'},
        {name: 'Midfielder', code: 'M'},
        {name: 'Forward', code: 'F'}
      ];
    
      var _checkTeamManager = function () { 
      if (!$scope.oteam || !$scope.oteam.managers)
        return false;
      var isManager = $scope.oteam.managers.some(function(manager) {  
        return manager === Authentication.user._id || manager._id === Authentication.user._id;
      }); 
      return isManager;
    };
    
      var loadTeam = function (callback) {
      var onTeamLoad = function (oteam) {
        $scope.oteam = oteam;
        $scope.isTeamManager = _checkTeamManager(); 
        
        $scope.sponsors = $scope.oteam.sponsors;
        if (callback)
        callback(oteam);
      };
      if ($stateParams.teamId) { 
        Oteams.get({teamId: $stateParams.teamId}, onTeamLoad);
      }
    };
      $scope.isTeamCoach = function () {
      if (!$scope.oteam || !$scope.oteam.coaches)
        return false;
      return $scope.oteam.coaches.some(function(coach) {
        return coach._id === Authentication.user._id;
      });
    };
     
    
      /*
      $scope.isOteamCaptain = function(member) {
        var user = $scope.authentication.user;
        if ( !member || !member.oteam) {
          return false;
        }
        //TODO
        return false;
      };
         


      $scope.displayStatus = function (status) {
        if (status === 'c')
            return $translate.instant('Applied');
        else if (status === 'active')
            return $translate.instant('Active');
        else if (status === 'deactive')
            return $translate.instant('Cancelled');
        return status;
      };
      */
      $scope.addMemeber = function(isValid) {

        $scope.result = null;
        if (!isValid) {
          $scope.errMsg = 'invalidData';
          return;
        }

        $http.post('/api/users', {targetType: 'team', target: $scope.oteam._id, users: [$scope.credentials]})
                .then(function(response) {
                  $scope.result = response.data[0];
                  if ($scope.result.valid) {
                    $scope.credentials = {};
                  }
                });
      };
      $scope.initInvite = function () {
        loadTeam();
        $scope.users = {};
        $scope.users.list = [];
        $scope.users.selectedList = [];
        $scope.invitation = {inviteLanguage:Authentication.user.language};
        $scope.inviteBy = 'message';
        

      };
      $scope.teamMembers = function () { 
        $scope.teamId = $stateParams.teamId;
        var q = {teamId: $scope.teamId};
        $scope.pagination = {
          currentPage: 1,
          pageChanged: function () { 
            q.page = $scope.pagination.currentPage;
            OtmemberService.teamPlayers.query(q, function(result){
                $scope.pagination.perPage = result.limit;
                $scope.pagination.totalItems = result.total;
                $scope.otmembers = result.data;
                if ($scope.otmembers && $scope.otmembers.length > 0){
                  $scope.oteam = $scope.otmembers[0].team;
                  
                  $scope.isTeamManager = _checkTeamManager(); 
                }
                else {
                  loadTeam();
                }
              }, function(err) {
                $scope.error = err.data.message;
              });
          }
        };

        $scope.pagination.pageChanged();

         
      };
      $scope.managedTeamMembers = function () { 
        $scope.teamId = $stateParams.teamId;
        var q = {teamId: $scope.teamId};
        q.limit = 64;  
        $scope.pagination = {
          currentPage: 1,
          pageChanged: function () { 
            q.page = $scope.pagination.currentPage;
            OtmemberService.teamMates.query(q, function(result){
                $scope.pagination.perPage = result.limit;
                $scope.pagination.totalItems = result.total;
                $scope.otmembers = result.data;
                if ($scope.otmembers && $scope.otmembers.length > 0){
                  $scope.oteam = $scope.otmembers[0].team;
                  
                  $scope.isTeamManager = _checkTeamManager(); 
                }
                else {
                  loadTeam();
                }
              }, function(err) {
                $scope.error = err.data.message;
              });
          }
        }; 
        $scope.pagination.pageChanged(); 
         
      };
      
      $scope.inviteUserByMessage = function() {
        if (!$scope.users.selectedUser) {
          $scope.error = $translate.instant('select_user');
          return;
        }
        OtmemberService.inviteUser($stateParams.teamId, $scope.users.selectedUser._id)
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

        OtmemberService.inviteEmail($stateParams.teamId, $scope.invitation.inviteEmail)
          .then(function(response) {
            $scope.msg = response.data.message;
            $scope.error = null;
          }, function(response) {
            $scope.error = response.data.message;
            $scope.msg = null;
          });
      };

      $scope.remove = function(otmember) {
        Otmembers.remove({ otmemberId: otmember._id }, function() {
          for(var i = 0; i < $scope.otmembers.length; i++){
            if ($scope.otmembers[i]._id === otmember._id) {
              $scope.otmembers.splice(i, 1);
              $scope.msg = $translate.instant('teamMemberDeleted') + otmember.user.displayName;
            }
          }
        });
      };

      $scope.loadEditForm = function() {
        if ($stateParams.otmemberId) { 
          Otmembers.get({otmemberId: $stateParams.otmemberId}, function (otemember) {
            $scope.member = otemember;
          });
        }
      };

      $scope.updateMember = function () {
        if(!$scope.member) {
          $scope.error = 'noMemberLoaded';
        }
        $scope.member.$update(function () {
          $state.go('oteams.managedMembers', {teamId: $scope.member.team._id});
        }, function (errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      };

      $scope.inviteMember = function(otmember) {
        OtmemberService.inviteUser($stateParams.teamId, otmember.user._id)
          .then(function(response) {
            $scope.msg = response.data.message;
            $scope.error = null;
          }, function(response) {
            $scope.error = response.data.message;
            $scope.msg = null;
          });
      };

      $scope.approve = function(otmember) {
        OtmemberService.acceptApplication(otmember._id) 
          .then(function(response) {    
            for(var i = 0; i < $scope.otmembers.length; i++){
              if ($scope.otmembers[i]._id === otmember._id) {                
                $scope.otmembers[i] = response.data; 
                $scope.msg = $translate.instant('teamMemberApproved') + otmember.user.displayName;
              }
            }
            
          });
      };

      /*
              $scope.findMyTeams = function () {
                  console.log('findMyTeams');
                  $scope.otmembers = OteamMemberService.volunteer.query(
                      {volunteerId: $scope.authentication.user._id});
              };


              $scope.cancelMembership = function (otmember) {
                  console.log('cancel');
                  sweetAlert({
                      title: $translate.instant('dh_deactivateMember'),
                      type: 'warning',
                      showCancelButton: true,
                      confirmButtonColor: '#DD6B5',
                      confirmButtonText: $translate.instant('bt_yes'),
                      cancelButtonText: $translate.instant('bt_cancel'),
                      closeOnConfirm: false,
                      closeOnCancel: false
                  }, function (isConfirm) {
                      if (isConfirm) {
                          $scope.actionOtmember('deactive', otmember._id);
                          sweetAlert({
                              title: $translate.instant('i_membershipCancelled'), 
                              timer: 500, 
                              showConfirmButton: false});
                      } else {
                          sweetAlert({title: $translate.instant('i_aborted'), timer: 500, showConfirmButton: false});
                          $location.path('/volunteers/myteams');
                      }

                  });
              };

              $scope.leaveOteam = function (otmember) {
                  console.log('cancel');
                  sweetAlert({
                      title: $translate.instant('dh_leaveOteam'),
                      type: 'warning',
                      showCancelButton: true,
                      confirmButtonColor: '#DD6B5',
                      confirmButtonText: $translate.instant('bt_yes'),
                      cancelButtonText: $translate.instant('bt_cancel'),
                      closeOnConfirm: false,
                      closeOnCancel: false
                  }, function (isConfirm) {
                      if (isConfirm) {
                          $scope.remove(otmember);
                          sweetAlert({title: $translate.instant('i_OteamLeft'), timer: 500, showConfirmButton: false});
                      } else {
                          sweetAlert({title: $translate.instant('i_aborted'), timer: 500, showConfirmButton: false});
                      }

                  });
              };

              $scope.activateMembership = function (otmember) {
                  console.log('activate');
                  console.log(otmember._id);
                  sweetAlert({
                      title: $translate.instant('dh_activateMember'),
                      type: 'warning',
                      showCancelButton: true,
                      confirmButtonColor: '#DD6B5',
                      confirmButtonText: $translate.instant('bt_yes'),
                      cancelButtonTest: $translate.instant('bt_cancel'),
                      closeOnConfirm: true,
                      closeOnCancel: true
                  }, function (isConfirm) {
                      if (isConfirm) {
                          $scope.actionOtmember('active', otmember._id);
                          sweetAlert({
                              title: $translate.instant('i_membershipActivated'), 
                              timer: 500, 
                              showConfirmButton: false});
                      } else {
                          sweetAlert({
                              title: $translate.instant('i_aborted'), 
                              timer: 500, 
                              showConfirmButton: false});
                      } 

                  });
              };

              $scope.actionOtmember = function (status, id) {
                  console.log(status + ':' + id);
                  OteamMemberService.action.status({oteamMemberId: id}, {'status': status}, function (otmember) {
                      var msg = '';
                      if (status === 'deactive') {
                          msg = 'l_oteamMember_cancelled';
                      }

                      if (status === 'applied') {
                          msg = 'l_oteamMember_applied';
                      }

                      if (status === 'active') {
                          msg = 'l_oteamMember_active';
                      }
                      $scope.msg = $translate.instant(msg);
                      if($scope.authentication.user.roles.indexOf('captain') > -1) {
                          $scope.teamMembers();
                      }
                      if($scope.authentication.user.roles.indexOf('volunteer') > -1) {
                          $scope.findMyTeams();
                      }
                  }, function(err){
                      $scope.err = err.data.message;
                  });

              };

              $scope.newMember = function () {
                  var query = $location.search();
                  if (!query.volunteerId) {
                      $scope.error = 'No volunteer selected!';
                      return;
                  }

                  $scope.memberUser = {
                      userId: query.volunteerId,
                      displayName: query.displayName

                  };

                  $scope.otmember = new Otmembers({
                      volunteer: query.volunteerId,
                      oteam: $scope.authentication.user.managedOteamId,
                      addedBy: $scope.authentication.user._id
                  });

                  $scope.oteam = {name: 'TestTeam'};

              };

              $scope.initUser = function () {
                  $scope.newUser = {};
              };
 */
      /*
                    // Create new Otmember
                    $scope.create = function () {
                        // Create new Otmember object
                        var otmember = $scope.otmember;

                        // Redirect after save
                        otmember.$save(function (response) {
                            $location.path('otmembers/' + response._id);
                        }, function (errorResponse) {
                            $scope.error = errorResponse.data.message;
                        });

                        // Clear form fields
                        this.name = '';
                    };

                    // Remove existing Otmember
                    $scope.remove = function (otmember) {
                        if (otmember) {
                            Otmembers.remove({otmemberId: otmember._id});
                            for (var i in $scope.otmembers) {
                                if ($scope.otmembers [i] === otmember) {
                                    $scope.otmembers.splice(i, 1);
                                }
                            }
                        } else {
                            $scope.otmember.$remove(function () {
                                $location.path('otmembers');
                            });
                        }
                    };

                    // Update existing Otmember
                    $scope.update = function () {
                        var otmember = $scope.otmember;

                        otmember.$update(function () {
                            $location.path('otmembers/' + otmember._id);
                        }, function (errorResponse) {
                            $scope.error = errorResponse.data.message;
                        });
                    };

                    // Find a list of Otmembers
                    $scope.find = function () {
                        $scope.otmembers = Otmembers.query();
                    };

                    // Find existing Otmember
                    $scope.findOne = function () {
                        $scope.otmember = Otmembers.get({
                            otmemberId: $stateParams.otmemberId
                        });
                    };
                    */
      var getTeamMemberData = function(otmembers, includeStaff){
         var oneRow = [];
         var dataSet = [];
         var oneCell = null;
         otmembers.forEach(function(otmember, index){
           var i = 0;
           oneRow =[]; 
           oneRow.push(otmember.user.displayName);
           oneRow.push(otmember.user.lastName);
           oneRow.push(otmember.user.firstName);
           oneRow.push(otmember.jerseyNumber);
           oneRow.push(otmember.user.email);
           oneRow.push(otmember.user.cellphone);
           oneRow.push(otmember.user.birthday);
           oneRow.push(otmember.user.gender);
           oneRow.push(otmember.user.idType);
           oneRow.push(otmember.user.idLast);   

           oneRow.push(otmember.status); 
          

           dataSet.push(oneRow);

         });
         return dataSet;
       };

      $scope.downloadTeamMembers = function() {
        if (!$scope.otmembers)
          return;
        var data = getTeamMemberData($scope.otmembers);
        $scope.CoreService.downloadData(data, 'oleole-team-members.csv'); 
      };

      $scope.cancel = function (){
        window.history.back();
      };
    }
]);
