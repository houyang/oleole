'use strict';

var path = require('path'),
  Promise = require('promise'),
  responseBuilder = require(path.resolve('./modules/core/server/response-builders/aggregate-builder'));

function Paginator(page, perPage) {
  this.page = Math.max(0, page);
  perPage = typeof perPage !== 'undefined' ? perPage : 10;
  this.perPage = Number(perPage);
  this.skip = (this.page - 1) * this.perPage;

  this.createPaginationQuery = function(query) {
    return query.limit(this.perPage).skip(this.skip);
  };

  this.renderResponse = function(query, items, res) {
    if (items && items.length === 0) {
      return res.jsonp({limit: perPage, total: 0, data: []});
    }

    var _this;

    return Promise.all(items.map(function(item) {
      if (item.constructor.name === 'model') {
        return responseBuilder.build(item, res.req);
      }

      return item;
    })).then(function(items) {
      if (typeof query === 'number') {
        if (items.length) {
          items = items.splice(_this.skip, (_this.perPage));
        }
        return res.jsonp({limit: perPage, total: query, data: items});
      }

      query.count(function(err, total) {
        if (err) throw err;

        return res.jsonp({limit: perPage, total: total, data: items});
      });
    }).catch(function(err) {
      console.error(err);
      console.error(err.stack);
      res.status(500).sendMessage('internal_server_error');
    });
  };

  this.renderEmptyResponse = function(res) {
    return res.jsonp({limit: perPage, total: 0, data: []});
  };
}

module.exports = function(page, perPage) {
  return new Paginator(page, perPage);
};
