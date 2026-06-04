'use strict';

// Reviews controller
angular.module('reviews').controller('ReviewsController', ['$scope','$http', '$state', '$stateParams', '$translate', '$location', 'Authentication', 'Reviews','ReviewService','localStorageService','CoreService','Oclubs','Otournaments', 'Oteams', 'Oplayers', 'Ogames',
    function($scope, $http, $state, $stateParams, $translate, $location, Authentication, Reviews, ReviewService, localStorageService, CoreService, Oclubs, Otournaments, Oteams, Oplayers, Ogames) {
      $scope.authentication = Authentication;
      $scope.reviewType = 'ogame';
      $scope.currentDate = new Date();
      $scope.adv = {};
      $scope.listPage = false;
      $scope.pageName = 'searchR';
      $scope.searchHit = 'dSearch_r';
      $scope.CoreService = CoreService;

      $scope.checkUpdateAuth = function(review) {
        if (!$scope.isPreview && review && $scope.authentication.user) {
          if (review.reviewer && review.reviewer._id === $scope.authentication.user._id) {
            return true;
          }
        }
        return false;
      };

      $scope.checkDeleteAuth = function(review) {
        if ($scope.authentication.user && !$scope.isPreview && review) {
          if (review.reviewer && review.reviewer._id === $scope.authentication.user._id) {
            return true;
          }

          if (review.oreferee && review.oreferee.user === $scope.authentication.user._id) {
            return true;
          }

          if (review.oplayer && review.oplayer.user === $scope.authentication.user._id) {
            return true;
          }

          if (review.review && review.oclub._id === $scope.authentication.user.managedSorgId) {
            return true;
          }

          if (review.oteam && review.oteam._id === $scope.authentication.user.managedVteamId) {
            return true;
          }

          if (review.vservice && review.vservice.createdBy === $scope.authentication.user._id) {
            return true;
          }

        }
        return false;
      };

      // Find existing Volunteer
      var findReview = function(reviewId) {
        Reviews.get({
          reviewId: reviewId
        }, function(review) {
          $scope.review = review;
          $scope.reviewType = $scope.review.reviewType;
        });

        $scope.isWizard = false;
      };
      var findVServiceReview = function(otournamentId) {
        $scope.review = Reviews.get({
          otournamentId: otournamentId
        });
        $scope.isWizard = false;
      };

      $scope.loadReview = function() {
        $scope.isPreview = Boolean(localStorageService.get('review.isPreview'));
        if ($scope.isPreview) {
          //Load review from local storage
          $scope.review = getLocalReview();
          $scope.averageReview($scope.review);
          $scope[$scope.reviewType] = localStorageService.get('review.' + $scope.reviewType);

        } else {
          var reviewId = $stateParams.reviewId;
          if (!reviewId) {
            var otournamentId = $stateParams.otournamentId;
            if (!otournamentId) {
              $scope.review = {};
            } else {
              findVServiceReview(otournamentId);
            }

          } else {
            findReview(reviewId);
          }
        }

      };
      $scope.getRateScoreImg = function(score) {
        var iscore = Math.floor(score);
        if (iscore < score) {
          return 'modules/reviews/img/' + iscore + '.5-star.png';
        } else {
          return 'modules/reviews/img/' + iscore + '-star.png';
        }
      };

      function parseNum(num) {
        return parseInt(num,10);
      }

      $scope.averageReview = function(review) {

        var sum = parseNum(review.qualityScore) + parseNum(review.skillScore) +
            parseNum(review.attitudeScore) + parseNum(review.timeScore);
        review.score = sum / 4;
      };

      $scope.new = function() {
        // Create new Review object
        var query = $location.search();
        $scope.reviewType = query.reviewType;
        if (!query.reviewType) {
          return;
        }

        $scope.review = new Reviews({
          qualityScore: 3,
          skillScore: 4,
          attitudeScore: 4,
          timeScore: 4
          //ReviewType: query.reviewType
        });

        //Set reviewType based on otournament
        $scope.setReviewTypeAndReviewee = function(ogame) {
        
          $scope.review.reviewType = 'ogame';
          $scope.review.ogame = ogame._id;
         

           
        };

        $scope.averageReview($scope.review);
        //Set reviewee
        $scope.review[query.reviewType] = query.reviewTo;

        if ($scope.reviewType === 'otournament') {

          Otournaments.get({
            otournamentId: query.reviewTo
          }, function(otournament) {
            $scope.otournament = otournament;
            $scope.setReviewTypeAndReviewee(otournament);
          });
        }

        if ($scope.reviewType === 'oclub') {
          Oclubs.get({
            oclubId: query.reviewTo
          }, function(oclub) {
            $scope.oclub = oclub;
          });
        }

        if ($scope.reviewType === 'oteam') {
          Oteams.get({
            oteamId: query.reviewTo
          }, function(oteam) {
            $scope.oteam = oteam;
          });
        }

        if ($scope.reviewType === 'oplayer') {
          Oplayers.get({
            oplayerId: query.reviewTo
          }, function(oplayer) {
            $scope.oplayer = oplayer;
          });
        }

        if ($scope.reviewType === 'ogame') {
          Ogames.get({
            gameId: query.reviewTo
          }, function(ogame) {
            $scope.ogame = ogame;
          });
        }

        if (Boolean(localStorageService.get('review.isPreview')) === true) {
          CoreService.hydrate($scope.review,'review');
          $scope.error = getErrors();
        }

      };

      // Create new Review
      $scope.create = function() {

        // Redirect after save
        $scope.review.$save(function(response) {
          removeAllLocalData();
          $location.path('reviews/' + response._id);
        }, function(errorResponse) {
          $scope.error = errorResponse.data.message;
        });

        // Clear form fields
        this.name = '';
      };

      // Remove existing Review
      $scope.remove = function(review) {

        sweetAlert({
          title: $translate.instant('dh_delete_review'),
          type: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#DD6B5',
          confirmButtonText: $translate.instant('bt_yes'),
          cancelButtonText: $translate.instant('bt_cancel'),
          closeOnConfirm: false ,
          closeOnCancel: false
        }, function(isConfirm) {
          if (isConfirm) {
            Reviews.delete(
                {reviewId: review._id},
                    function() {
                      if ($scope.reviews) {
                        for (var i in $scope.reviews) {
                          if ($scope.reviews[i] === review) {
                            $scope.reviews.splice(i, 1);
                            sweetAlert({title: $translate.instant('i_deleted'), timer: 1500, showConfirmButton: false});
                            $scope.pagination.totalItems = $scope.reviews.length;
                          }
                        }
                      } else {
                        sweetAlert({title: $translate.instant('i_deleted'), timer: 1500, showConfirmButton: false});
                        window.history.back();
                      }
                    });

          } else {
            sweetAlert({title: $translate.instant('i_cancelled'),timer: 500, showConfirmButton: false});
          }

        });

      };

      // Update existing Review
      $scope.update = function() {
        if (Boolean(localStorageService.get('review.isPreview')) === true) {
          $scope.new();
        }
        var review = $scope.review;

        review.$update(function() {
          removeAllLocalData();
          $location.path('reviews/' + review._id);
        }, function(errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      };

      // Find a list of Reviews
      $scope.reviewAllowed = false;

      //TODO: not fully implemented yet
      $scope.search = function() {
        var q = {};
        angular.extend(q, $stateParams);
        console.log($stateParams);

        $scope.pagination = {
          currentPage: 1,
          pageChanged: function() {
            q.page = $scope.pagination.currentPage;
            Reviews.query(q, function(result) {
              $scope.reviews = result.data;
              $scope.pagination.perPage = result.limit;
              $scope.pagination.totalItems = result.total;
            }, function(httpErrorResponse) {
              $scope.error = httpErrorResponse.message;
            });
          }
        };

        $scope.pagination.pageChanged();
      };

      $scope.find = function() {
        if (!$scope.authentication.user) {
          return;
        }

        var q = {};

        if ($state.is('oplayers.reviews')) {
          $http.get('/api/oplayers/' + $stateParams.oplayerId + '/reviewAllowed').success(function(response) {
            $scope.reviewAllowed = response.reviewAllowed;

          }).catch(function(err) {
            $scope.error = err.data.message;
          });
        }

        if ($state.is('seniors.reviews')) {

          $http.get('/api/seniors/' + $stateParams.seniorId + '/reviewAllowed').success(function(response) {
            $scope.reviewAllowed = response.reviewAllowed;
          }).catch(function(err) {
            $scope.error = err.data.message;
          });
        }

        if ($state.is('oteams.reviews')) {
          $http.get('/api/oteams/' + $stateParams.oteamId + '/reviewAllowed').success(function(response) {
            $scope.reviewAllowed = response.reviewAllowed;
          }).catch(function(err) {
            $scope.error = err.data.message;
          });
        }

        if ($state.is('oclubs.reviews')) {
          $http.get('/api/oclubs/' + $stateParams.oclubId + '/reviewAllowed').success(function(response) {
            $scope.reviewAllowed = response.reviewAllowed;
          }).catch(function(err) {
            $scope.error = err.data.message;
          });
        }

        if ($state.is('otournaments.reviews')) {
          $http.get('/api/otournaments/' + $stateParams.otournamentId + '/reviewAllowed').success(function(response) {
            $scope.reviewAllowed = response.reviewAllowed;
          }).catch(function(err) {
            $scope.error = err.data.message;
          });
        }

        angular.extend(q, $stateParams);
        console.log($stateParams);
        var reviewType = $state.current.name.split('.')[0].slice(0,-1);
        var reviewTo = $stateParams[reviewType + 'Id'];

        $scope.uiSrefOptions = {
          reviewType: reviewType,
          reviewTo: reviewTo
        };
        console.log($scope.uiSrefOptions);
        $scope.pagination = {
          currentPage: 1,
          pageChanged: function() {
            q.page = $scope.pagination.currentPage;
            ReviewService[reviewType].query(q, function(result) {
              $scope.reviews = result.data;
              $scope.pagination.perPage = result.limit;
              $scope.pagination.totalItems = result.total;
            }, function(httpErrorResponse) {
              $scope.error = httpErrorResponse.message;
            });
          }
        };

        $scope.pagination.pageChanged();
      };

      // Find existing Review
      $scope.findOne = function() {
        $scope.review = Reviews.get({
          reviewId: $stateParams.reviewId
        });
      };

      $scope.cancel = function() {
        window.history.back();
      };

      $scope.saveFromPreview = function() {
        $scope.isPreview = false;
        $scope.new();
        //Check preview is from create or update.
        if (getHistoryPath() === '/reviews/create') {
          $scope.review.$save(function(response) {
            removeAllLocalData();
            $location.path('reviews/' + response._id);
          }, function(errorResponse) {
            localStorageService.set('error',errorResponse.data.message);
            $location.path(getHistoryPath());
          });
        } else {
          $scope.update();
        }
      };

      $scope.isPreview = false;

      $scope.preview = function() {
        $scope.isPreview = true;

        //Save the review type account in local storage
        // e.g. review.otournament = $scope.otournament
        localStorageService.set('review.' + $scope.reviewType,$scope[$scope.reviewType]);

        localStorageService.set('review.isPreview',$scope.isPreview);
        localStorageService.set('review.urlHistory',$location.path());
        setLocalReview($scope.review);
        $location.path('/reviews/preview');
      };

      function getHistoryPath() {
        return localStorageService.get('review.urlHistory');

      }

      $scope.unPreview = function() {
        $location.path(getHistoryPath());
        $scope.review = getLocalReview();
      };

      function getLocalReview() {
        return localStorageService.get('review');
      }

      function removeLocalReview() {
        localStorageService.remove('review');
      }

      function removeAllLocalData() {
        localStorageService.clearAll();
      }

      /**
      * Return http errors
      */

      function getErrors() {
        return localStorageService.get('error');
      }

      function setLocalReview(review) {
        localStorageService.set('review',review);
      }

    }
]);

