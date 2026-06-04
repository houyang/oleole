'use strict';
/*
Angular.module('photos').directive('photogrpaher', [
	function() {
		return {
			template: '<div></div>',
			restrict: 'E',
			link: function postLink(scope, element, attrs) {
				// Photogrpaher directive logic
				// ...

				element.text('this is the photogrpaher directive');
			}
		};
	}
]);
*/
angular.module('photos').directive('photographer', [
	function() {
  // Link to document elements
  angular.element(document).ready(function() {
    var video = angular.element(document.querySelector('#video'));
    var canvas = angular.element(document.querySelector('#canvas'));
    var videoStream = null;
    /*
   Photographer.video = video;
   photographer.canvas = canvas;
   photographer.start();
    */
  });
  // Return the Photographer template for the tag <div photographer/>
  return {
    templateUrl: '/#!/photos/photographer.html'
  };

	}
]);

function takePhoto() {
  /*
  Photographer.snapshot();
  var dataUrl = canvas.toDataURL('image/png');
  photographer.generatePhotos(dataUrl);
  */
}

/********************
 Photographer Object
*********************/
/*
Var photographer = new Photographer();
function Photographer() {
  this.video = null;
  this.canvas = null;
  this.bigPhoto = null;
  this.smallPhoto = null;
}
Photographer.prototype.snapshot = function()
{
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  var myButton = document.getElementById('buttonUpload');
  if (myButton) myButton.disabled = false;
}
Photographer.prototype.start = function()
{
  if ((typeof window === 'undefined') || (typeof navigator === 'undefined')) alert('This page needs a Web browser with the objects window.* and navigator.*!');
  else if (!(this.video && this.canvas)) alert('HTML context error!');
  else
  {
    if (navigator.getUserMedia) navigator.getUserMedia({video:true}, this.gotStream, this.noStream);
    else if (navigator.oGetUserMedia) navigator.oGetUserMedia({video:true}, this.gotStream, this.noStream);
    else if (navigator.mozGetUserMedia) navigator.mozGetUserMedia({video:true}, this.gotStream, this.noStream);
    else if (navigator.webkitGetUserMedia) navigator.webkitGetUserMedia({video:true}, this.gotStream, this.noStream);
    else if (navigator.msGetUserMedia) navigator.msGetUserMedia({video:true, audio:false}, this.gotStream, this.noStream);
    else alert('getUserMedia() not available from your Web browser!');
  }
}
Photographer.prototype.gotStream = function(stream)
{
  var myButton = document.getElementById('buttonStart');
  if (myButton) myButton.disabled = true;
  videoStream = stream;
  video.onerror = function ()
  {
    if (video) stop();
  };
  stream.onended = this.noStream;
  if (window.webkitURL) video.src = window.webkitURL.createObjectURL(stream);
  else if (video.mozSrcObject !== undefined)
  {//FF18a
    video.mozSrcObject = stream;
    video.play();
  }
  else if (navigator.mozGetUserMedia)
  {//FF16a, 17a
    video.src = stream;
    video.play();
  }
  else if (window.URL) video.src = window.URL.createObjectURL(stream);
  else video.src = stream;
  myButton = document.getElementById('buttonSnap');
  if (myButton) myButton.disabled = false;
  myButton = document.getElementById('buttonStop');
  if (myButton) myButton.disabled = false;
}
Photographer.prototype.stop = function()
{
  var myButton = document.getElementById('buttonStop');
  if (myButton) myButton.disabled = true;
  myButton = document.getElementById('buttonSnap');
  if (myButton) myButton.disabled = true;
  if (videoStream)
  {
    if (videoStream.stop) videoStream.stop();
    else if (videoStream.msStop) videoStream.msStop();
    videoStream.onended = null;
    videoStream = null;
  }
  if (video)
  {
    video.onerror = null;
    video.pause();
    if (video.mozSrcObject)
      video.mozSrcObject = null;
      video.src = "";
  }
  myButton = document.getElementById('buttonStart');
  if (myButton) myButton.disabled = false;
}
Photographer.prototype.noStream = function()
{
  alert('Access to camera was denied!');
}
Photographer.prototype.generatePhotos = function(dataUrl) {
  // Create the wished picture formats
  img = new Image();
  img.onload = function() {
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext("2d");
    // 144x144
    canvas.width = 144;
    canvas.height = 144;
    ctx.drawImage(img, 0, 0, 144, 144);
    var pngBIG = canvas.toDataURL("image/png");
    photographer.bigPhoto = pngBIG;
    // 32x32
    canvas.width = 32;
    canvas.height = 32;
    ctx.drawImage(img, 0, 0, 32, 32);
    var pngSMALL = canvas.toDataURL("image/png");
    photographer.smallPhoto = pngSMALL;
  }
  photographer.smallPhoto = null;
  photographer.bigPhoto = null;
  img.src = dataUrl;
}
*/
