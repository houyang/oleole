'use strict';

var url = require('url');
var http = require('http');
var bwip = require('bwip');
var async = require('async');
var mongoose = require('mongoose');

exports.genBarCode = function(req, res) {

  var args = url.parse(req.url, true).query; 
  var wscale = parseInt(args.wscale, 10) || 1;
  var hscale = parseInt(args.hscale, 10) || 1;
  var rotate = args.rotate || 'N';
  var bcid = args.bcid || 'qrcode';
  var text = args.bcText;

  if (!text)
      return res.status(400).json('Bar code text not specified.\r\n');
  if (!bcid)
      return res.status(400).json('Bar code type not specified.\r\n');

  // Remove the non-BWIPP options
  delete args.wscale;
  delete args.hscale;
  delete args.rotate;
  delete args.text;
  delete args.bcid;

  // Return a PNG-encoded image
  var png = bwip.png(bcid, text, wscale, hscale, rotate, args);

  res.writeHead(200, {'Content-Type': 'image/png'});
  res.end(png, 'binary');
};
