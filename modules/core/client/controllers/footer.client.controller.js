'use strict';

angular.module('core').controller('FooterController', ['$scope', '$rootScope', '$document', '$state', 'Authentication', 'Menus', '$translate', '$locale', 'Users', '$timeout', '$location', '$window',
    function($scope, $rootScope, $document, $state, Authentication, Menus, $translate, $locale, Users, $timeout, $location, $window) {
      // Expose view variables
      $scope.$state = $state;
      $scope.authentication = Authentication;
      $scope.title = $document[0].title;
      var siteName = '我擂我乐';
      var siteUrl = 'http://www.oleole.org';
      var siteLogo = 'http://www.oleole.org/modules/core/img/brand/logo48.png';

      var openShareWin = function(shareUrl, urlParam, titleParam) {
        shareUrl = shareUrl + '&' + urlParam + '=' + encodeURIComponent($location.absUrl());
        shareUrl += '&' + titleParam + '=' + encodeURIComponent($scope.title);
        window.open(shareUrl,'_blank','width=' + $window.innerWidth + ',height=' + $window.innerHeight + ',toolbar=no,menubar=no,scrollbars=no,resizable=1,location=no,status=0');

      };
      $scope.getLocale = function () { 
        return $locale.id;
      };

      $scope.share2QQZone = function() {
        // Window.open('/api/share/qqzone/' +
        //     encodeURIComponent($location.absUrl())  + '/' + encodeURIComponent($scope.title));

        var shareUrl = 'http://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?';
        shareUrl += '&showcount=1' ;
        shareUrl += '&desc=' + encodeURIComponent('分享的描述');
        shareUrl += '&summary=' + encodeURIComponent('分享摘要');
        shareUrl += '&site=' + encodeURIComponent(siteName);
        shareUrl += '&pics=' + encodeURIComponent(siteLogo);

        openShareWin(shareUrl, 'url', 'title');
      };
      $scope.share2QQWeibo = function() {

        var shareUrl = 'http://v.t.qq.com/share/share.php?';
        shareUrl += '&appkey=lUiQlw4SEgiIUNWC';
        shareUrl += '&showcount=1' ;
        shareUrl += '&site=' + encodeURIComponent(siteName);
        shareUrl += '&pics=' + encodeURIComponent(siteLogo);

        openShareWin(shareUrl, 'url', 'title');
      };
      /**
      <a href="javascript:void((function(s,d,e,r,l,p,t,z,c){var%20f='http://v.t.sina.com.cn/share/share.php?appkey=真实的appkey',u=z||d.location,p=['&url=',e(u),'&title=',e(t||d.title),'&source=',e(r),'&sourceUrl=',e(l),'&content=',c||'gb2312','&pic=',e(p||'')].join('');function%20a(){if(!window.open([f,p].join(''),'mb',['toolbar=0,status=0,resizable=1,width=440,height=430,left=',(s.width-440)/2,',top=',(s.height-430)/2].join('')))u.href=[f,p].join('');};if(/Firefox/.test(navigator.userAgent))setTimeout(a,0);else%20a();})(screen,document,encodeURIComponent,'','','图片链接|默认为空','标题|默认当前页标题','内容链接|默认当前页location','页面编码gb2312|utf-8默认gb2312'));">分享至微博</a>
      */
      $scope.share2SinaWeibo = function() {
        var shareUrl = 'http://v.t.sina.com.cn/share/share.php?&appkey=3096954108';
        shareUrl += '&source=' + encodeURIComponent(siteName);
        //ShareUrl += '&sourceUrl=' + encodeURIComponent(siteUrl);
        shareUrl += '&content=' + 'utf-8';
        shareUrl += '&pic=' + encodeURIComponent(siteLogo);
        openShareWin(shareUrl, 'url', 'title');

      };
      $scope.share2GoogleBm = function() {
        openShareWin('http://www.google.com/bookmarks/mark?op=add&', 'bkmk', 'title');
      };

      $scope.share2Renren = function() {
        var shareUrl = 'http://share.renren.com/share/buttonshare.do?';
        openShareWin(shareUrl, 'link', 'title');
      };

      $scope.share2Facebook = function() {

        var shareUrl = 'http://www.facebook.com/sharer/sharer.php?';
        openShareWin(shareUrl, 'u', 't');
      };

      $scope.share2Twitter = function() {
        var shareUrl = 'http://twitter.com/intent/tweet?';
        openShareWin(shareUrl, 'url', 'text');
      };
      $scope.share2Baidu = function() {
        var shareUrl = 'http://tieba.baidu.com/f/commit/share/openShareApi?';
        shareUrl += '&pic=' + encodeURIComponent(siteLogo);
        openShareWin(shareUrl, 'url', 'text');
      };

    }
]);
