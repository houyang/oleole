'use strict';
// Edocs controller
angular.module('edocs').controller('EdocsController', ['$scope', '$stateParams', '$translate', '$state', '$location', 'Authentication','Edocs', 'MetaDataService', '$window', '$timeout', 'EdocService', 'Otournaments', 'TournamentService','CoreService', 'Upload', 'cfpLoadingBar',
    function($scope, $stateParams, $translate, $state, $location, Authentication, Edocs, MetaDataService, $window, $timeout, EdocService, Otournaments, TournamentService, CoreService, Upload, cfpLoadingBar) {
      $scope.authentication = Authentication;
      $scope.adv = {};
      $scope.listPage = true;
      $scope.pageName = 'searchD';
      $scope.searchHit = 'dSearch_d';
      $scope.CoreService = CoreService;

      $scope.clearSelection = function() {
        $scope.keywords = '';
        $scope.adv = {
          showAdvSearch: true
        };

      };
      var loadTournament = function (callback) {
        Otournaments.get({tournamentId: $stateParams.id}, function (otournament) {
          $scope.otournament = otournament;
          $scope.edoc.tournament = otournament;
          if (otournament.sponsors && otournament.sponsors.length > 0){
            $scope.sponsors = otournament.sponsors; 
          } 
          if (callback)
            callback(otournament);
        });
      }; 
      
      function getServiceCodeName() {
        $scope.vServiceCodeNames = MetaDataService.vtServiceList();
      }
      // Create new Edoc
      $scope.create = function(isValid) {
        if (!isValid) {
          $scope.errMsg = 'invalid' ;//$scope.edocForm.title.$error;
          return;
        }

        if ($scope.edoc.sourceType === 'internal' && !$scope.edoc.content ) {
          $scope.errMsg = $translate.instant('edoc.content.required');
          return;
        }
        if ($scope.edoc.sourceType === 'external' && !$scope.edoc.contentPath) {
          $scope.errMsg = $translate.instant('edoc.contentPath.required');
          return;
        }

        // Create new Edoc object
        // Redirect after save
        $scope.edoc.$save(function(response) { 
          $location.path('/edocs/' + response._id + '/preview');
        }, function(errorResponse) {
          $scope.error = errorResponse.data.message;
          return false;
        });

        // Clear form fields
        this.name = '';
      };

      $scope.new = function() {
        //getServiceCodeName(); 
        $scope.pageName = 'edocs.create';
       
        $scope.edoc = new Edocs({
          publisherType: 'site',
          sourceType: 'external',
          category: 'doc',
          serviceType: 'S00',
          status: 'draft',
          rankings: 0,
          contentType: 'doc'
        });
        var publisherType = 'site';
        if ($stateParams.publisherType) {
          publisherType = $stateParams.publisherType;
          $scope.edoc.publisherType = publisherType; 
          var id = $stateParams.id;
          switch (publisherType){
            case 'tournament':
              $scope.edoc.tournament = id;
              loadTournament();
              break;
            case 'team':
              $scope.edoc.team = id;
              break;
            case 'club':
              $scope.edoc.club = id;
              break;
            default:
              $scope.edoc.publisherType = 'site'; 
          }
        }
      };

      // Remove existing Edoc
      $scope.remove = function(edoc) {  
        if (edoc) {
          Edocs.remove({edocId: edoc._id});
          if ($scope.edocs) {
            for (var i in $scope.edocs) {
              if ($scope.edocs [i] === edoc) {
                $scope.edocs.splice(i, 1);
                break;
              }
            }
          }
          else { 
            $window.history.back();
          }
        } 
        else {
          $scope.edoc.$remove(function () { 
            $window.history.back();
            // $location.path('articles');
          });
        }
        
      };

      var update = function(edoc) {
        Edocs.update({edocId: edoc._id}, edoc);
      };

      /**
       * Checks if an edoc can be updated
       *
       * @param edoc
       * @returns {boolean}
       */
      $scope.isEditable = function(edoc) {
        edoc = edoc || $scope.edoc;
        if (!Authentication.user || !edoc) return false;

        if (Authentication.user.defaultRole === 'admin' || Authentication.user.defaultRole === 'operator') {
          return true;
        }
        if ((edoc.publisherType === 'tournament') && edoc.tournament && ( edoc.tournament.directors)){
          return TournamentService.isTournamentDirector(Authentication.user, edoc.tournament);
        }
        return edoc.status === 'draft' || Authentication.user.defaultRole === 'admin';
      };

      /**
       * Checks if an edoc can be published
       *
       * @param edoc
       * @returns {boolean}
       */
      $scope.isPublishable = function(edoc) {
        return Authentication.user.defaultRole === 'admin';
      };

      //Make the doc status to 'inactive'
      $scope.deactivateDoc = function(edoc) {
        edoc.status = 'inactive';
        update(edoc);
      };
      //Make the doc status to 'published'
      $scope.publishDoc = function(edoc) {
        edoc.status = 'published';
        update(edoc);
      };

      //Make the doc ranking to 100
      $scope.promoteDoc = function(edoc) {
        edoc.ranking = 100;
        update(edoc);
      };
      //Make the doc ranking to 0
      $scope.demoteDoc = function(edoc) {
        edoc.ranking = 0;
        update(edoc);
      };

      // Update existing Edoc
      $scope.update = function() {
        var edoc = $scope.edoc;

        edoc.$update(function(edoc) { 
          $location.path('/edocs/' + edoc._id + '/preview');
        }, function(errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      };

      $scope.date = {};

      $scope.date.disabled = function(date, mode) {
        return false; //( mode === 'day' && ( date.getDay() === 0 || date.getDay() === 6 ) );
      };
      $scope.date.toggleMin = function() {
        $scope.date.minDate = $scope.date.minDate ? null : new Date(1900, 1, 1);

      };
      $scope.date.toggleMin();
      $scope.date.toggleMax = function() {
        //$scope.maxDate = $scope.maxDate ? null : new Date(2000, 1, 1);
        //$scope.maxDate.setFullYear($scope.maxDate.getFullYear() - 14);

      };
      $scope.date.toggleMax();

      $scope.date.openStartDatePicker = function($event) {
        $event.preventDefault();
        $event.stopPropagation();
        $scope.date.startDatePickerOpened = true;
      };

      $scope.date.openEndDatePicker = function($event) {
        $event.preventDefault();
        $event.stopPropagation();
        $scope.date.endDatePickerOpened = true;
      };

      $scope.date.dateFormat = 'dd MMM yyyy';

      var search = function(q) {
        q.sort = '-ranking,-createdDate';
        $scope.pagination = {
          currentPage: 1,
          pageChanged: function() { 
            q.page = $scope.pagination.currentPage;

            Edocs.query(q, function(result) {
              // Temporary workaround for fixing pagination not showing bug
              $timeout(function() {
                $scope.edocs = result.data;
                $scope.pagination.perPage = result.limit;
                $scope.pagination.totalItems = result.total;
              });
            }, function(httpErrorResponse) {
              $scope.error = httpErrorResponse.message;
            });
          }
        };
        $scope.pagination.pageChanged();
      };

      // Find a list of Edocs from one category
      $scope.searchOneCategory = function(category) {
        var q = {};

        if ($scope.adv.keywords !== '') {
          q.keywords = $scope.adv.keywords;
        }

        if ($scope.adv.selectedStartDate) {
          q.startDate = $scope.adv.selectedStartDate;
        }

        if ($scope.adv.selectedEndDate) {
          q.endDate = $scope.adv.selectedEndDate;
        }

        if ($scope.adv.selectedServiceType) {
          q.serviceType = $scope.adv.selectedServiceType;
        }

        if (category) {
          q.category = category;
        }
        search(q);
      };
      // Find a list of Edocs
      $scope.search = function() {
        var q = {};

        if ($scope.adv.keywords !== '') {
          q.keywords = $scope.adv.keywords;
        }

        if ($scope.adv.selectedStartDate) {
          q.startDate = $scope.adv.selectedStartDate;
        }

        if ($scope.adv.selectedEndDate) {
          q.endDate = $scope.adv.selectedEndDate;
        }

        if ($scope.adv.selectedServiceType) {
          q.serviceType = $scope.adv.selectedServiceType;
        }

        if ($scope.adv.category) {
          q.category = $scope.adv.category;
        }
        search(q);
      };

      $scope.searchPage = function() {
        getServiceCodeName();
        $scope.search();
      };

      $scope.findNews = function() {
        search({category: 'news'});
      };
      $scope.findStories = function() {
        search({category: 'story'});
      };
      $scope.findDocs = function() {
        search({category: 'doc'});
      };

      var recent = function(category) {
        Edocs.query({category: category, sort: '-ranking,-createdDate', limit: 4}, function(result) {
          $scope.edocs = result.data;
        }, function(httpErrorResponse) {
          $scope.error = httpErrorResponse.message;
        });
      };

      $scope.recentNews = function() {
        recent('news');
      };
      $scope.recentStories = function() {
        recent('story');
      };
      $scope.recentDocs = function() {
        recent('doc');
      };
      // Find existing Edoc
      $scope.findOne = function() {
        
        if ($stateParams.confirmDelete) {
          $scope.confirmDelete = $stateParams.confirmDelete;
        }
        Edocs.get({
          edocId: $stateParams.edocId
        }, function (edoc){ 
          $scope.edoc = edoc;
          $scope.otournament = edoc.tournament;
          return edoc;
        });
      };
      
      $scope.edit = function() {
        $scope.findOne();
        getServiceCodeName();
      };

      $scope.cancel = function() {
        $window.history.back();
      };

      //file upload

      $scope.uploadType = 'selectP';

      $scope.file = {};
      $scope.submitFiles = function() {
        $scope.upload($scope.file.files);
      };

      $scope.cancelFiles = function() {
        $scope.file.files = null;
      };

      $scope.preview = '';
      var query = $location.search();
      // upload on file select or drop
      $scope.upload = function (files) {

        if(!query.publisherType) {
          return;
        }

        cfpLoadingBar.start();

        // Clear messages
        $scope.success = $scope.error = null;

        Upload.upload({
          url: 'api/files/upload',
          data: {file: files, type: query.publisherType, id: query.id}
        }).then(function (response) {
          $scope.msg = response.data.message;
          cfpLoadingBar.complete();

        }, function (response) {
          console.log('Error status: ' + response.data.status);
          $scope.error = response.data.message;
        }, function (evt) {
          var progressPercentage = parseInt(100.0 * evt.loaded / evt.total);

          //console.log('progress: ' + progressPercentage + '% ' + evt.config.data.file.name);
        });
      };
    }
]);
