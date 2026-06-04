 'use strict';

// Photos controller
angular.module('photos').controller('PhotosController', ['$scope', '$http', '$stateParams','$translate', '$location', 'Authentication', '$timeout', '$window','Photos','PhotographerService', 'cfpLoadingBar', 'Upload',
    function($scope, $http, $stateParams, $translate, $location, Authentication, $timeout, $window, Photos, PhotographerService, cfpLoadingBar, Upload) {
      $scope.authentication = Authentication;

      var query = $location.search();
      if (!query.type) query.type = 'user';
      if (query.type === 'user'){
        $scope.preview = $scope.authentication.user.imagePath.medium;
      }
      else if (!query.id) {
        $location.path('/');
      }

      $scope.submit = function() {
        if ($scope.fileUpload.file.$valid && $scope.file) {
          $scope.upload($scope.file);
        }
      };

      $scope.filedDragged = function(file) {
        $scope.file = file;
      };

      $scope.preview = $scope.authentication.user.imagePath.medium;

      // upload on file select or drop
      $scope.upload = function (file) {
        cfpLoadingBar.start();

        // Clear messages
        $scope.success = $scope.error = null;

        Upload.upload({
          url: 'api/photos/upload',
          data: {file: file, type: query.type, id: query.id}
        }).then(function (response) {
          $scope.msg = response.data.message;
          cfpLoadingBar.complete();
          Webcam.reset();

          if ($scope.wizard === true) {
            $scope.$emit('wizard-nextstep');
            return;
          }
          if (query.type === 'user') {
            // Query string time is added to reload image from the same url
            Authentication.user.imagePath.medium = response.data.path.medium + '?time=' + Date.now() ;
          }
        }, function (response) {
          console.log('Error status: ' + response.data.status);
          $scope.error = response.data.message;
        }, function (evt) {
          var progressPercentage = parseInt(100.0 * evt.loaded / evt.total);
          console.log('progress: ' + progressPercentage + '% ' + evt.config.data.file.name);
        });
      };


      $scope.photo = {};
      $scope.uploadType = 'selectP';

      var dataURItoBlob = function(dataURI) {
        // Convert base64/URLEncoded data component to raw binary data held in a string
        var byteString;
        if (dataURI.split(',')[0].indexOf('base64') >= 0)
          byteString = atob(dataURI.split(',')[1]);
        else
          byteString = decodeURI(dataURI.split(',')[1]);

        // Separate out the mime component
        var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];

        // Write the bytes of the string to a typed array
        var ia = new Uint8Array(byteString.length);
        for (var i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }

        return new Blob([ia], {type: mimeString});
      };

      $scope.$watch('uploadType', function() {
        // UploadType has changed;
        if ($scope.uploadType === 'takeP') {
          Webcam.set({
            // Live preview size
            width: 300,
            height: 300,

            // Format and quality
            image_format: 'jpeg',
            jpeg_quality: 90
          });
          Webcam.attach('#camera');
          $scope.takeSnapshot = function() {
            Webcam.snap(function(dataURL) {
              var blob = dataURItoBlob(dataURL);
              $scope.preview = dataURL;
              $scope.file = blob;
            });
          };
        } else {
          Webcam.reset();
        }
      });

      // Create new Photo
      $scope.create = function() {
        // Create new Photo object
        var photo = new Photos({
          name: this.name
        });

        // Redirect after save
        photo.$save(function(response) {
          $location.path('photos/' + response._id);
        }, function(errorResponse) {
          $scope.error = errorResponse.data.message;
        });

        // Clear form fields
        this.name = '';
      };

      // Remove existing Photo
      $scope.remove = function(photo) {
        if (photo) { photo.$remove();

          for (var i in $scope.photos) {
            if ($scope.photos [i] === photo) {
              $scope.photos.splice(i, 1);
            }
          }
        } else {
          $scope.photo.$remove(function() {
            $location.path('photos');
          });
        }
      };

      // Update existing Photo
      $scope.update = function() {
        var photo = $scope.photo ;

        photo.$update(function() {
          $location.path('photos/' + photo._id);
        }, function(errorResponse) {
          $scope.error = errorResponse.data.message;
        });
      };

      // Find a list of Photos
      $scope.find = function() {
        $scope.photos = Photos.query();
      };

      // Find existing Photo
      $scope.findOne = function() {
        $scope.photo = Photos.get({
          photoId: $stateParams.photoId
        });
      };
      $scope.cancel = function() {
        $window.history.back();
      };
    }
]);
