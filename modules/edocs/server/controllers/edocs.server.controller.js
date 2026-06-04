'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Edoc = mongoose.model('Edoc'),
    path = require('path'),
    perPage = 10,
    _ = require('lodash'),
    fs = require('fs'),
    utils = require(path.resolve('./modules/core/server/controllers/utils')),
    Promise = require('promise'),
    paginatorService = require(path.resolve('./modules/paginator/server/services/paginator')),
    middlewares = require(path.resolve('./modules/core/server/services/middlewares')),
    inputFilter = require('../inputfilters/edoc.inputfilter'),
    edocCons = require(path.resolve('./modules/edocs/server/models/edoc.server.constants')),
    oclubCons = require(path.resolve('./modules/oclubs/server/models/oclub.server.constants')),
    teamCons = require(path.resolve('./modules/oteams/server/models/oteam.server.constants')),
    tournamentCons = require(path.resolve('./modules/otournaments/server/models/otournament.server.constants')),
    tournamentPolicy = require(path.resolve('./modules/otournaments/server/policies/otournaments.server.policy')),
    Otournament = mongoose.model('Otournament'),
    nameGenerator = require(path.resolve('./modules/photos/server/services/name-generator')),
    config = require(path.resolve('./config/config')),
    mkdirp = require('mkdirp'),
    mime = require('mime'),
    gm = require('gm'),
    uuid = require('node-uuid'),
    populateOpts = {
    paths: 'team tournament club',
    options: {
      populate: { 
        'team': {select: teamCons.TEAM_SELECT_FIELDS}, 
        'tournament':{select:tournamentCons.TOURNAMENT_SELECT_FIELDS}, 
        'club': {select: oclubCons.CLUB_SELECT_FIELDS}
        
      }
    }};

/**
 * Create a Edoc
 */
exports.create = function(req, res) {
  if (!req.user) return res.status(401).sendMessage('not_authenticated');
 
  var edoc = new Edoc(inputFilter.filter(req.body));
  edoc.addedBy = req.user; 

  // Only allow site operator to create draft edocs
  if (req.user.isSiteOperator() && edoc.status !== 'draft') {
    return res.status(403).sendMessage('not_authorized');
  }
  
  if (edoc.publisherType === edocCons.PUBLISHER_TOURNAMENT ){
  
    Otournament.findById(req.body.tournament._id || req.body.tournament)
      .exec()
      .then(function(otournament) {
        req.otournament = otournament;
        if( !tournamentPolicy.isGranted(req, otournament)) { 
          console.log('not granted' ); 
          return res.status(403).sendMessage('not_authorized');
        }
      }); 
      
  }
  
  //todo: tournament diretor can create/modify the doc for the tournamen
  //todo: club manage can create/modify the doc for the club
  //todo: team manage can create/modify the doc for the team
  edoc.save(function(err) {
    if ('internal' === edoc.sourceType) {
      edoc.contentPath = '/edocs/' + edoc._id + '/view';
      edoc.save();
    }
 
    if (err) return res.status(400).sendValidationMessage(err);
 
    res.status(201).send(edoc);
  });
};

/**
 * Show the current Edoc
 */
exports.read = function(req, res) {
  res.jsonp(req.edoc);
};

/**
 * Count Edocs
 */
exports.count = function(req, res, next) {
  Edoc.count().exec(function(err, count) {
    if (err) return next(err);

    res.jsonp({count: count});
  });
};

/**
 * Update a Edoc
 */
exports.update = function(req, res) {
  var edoc = req.edoc;
  console.log('test update');
  edoc = _.extend(edoc, inputFilter.filter(req.body));
  edoc.modifiedBy = req.user;

  edoc.save(function(err) {
    if (err) return res.status(400).sendValidationMessage(err);

    res.status(200).send(edoc);
  });
};

/**
 * Delete an Edoc
 */
exports.delete = function(req, res, next) {
  var edoc = req.edoc;

  if (edoc.status === 'published' && !req.user.isSiteAdmin()) {
    return res.status(403).sendMessage('forbidden');
  }

  edoc.remove(function(err) {
    if (err) return next(err);

    res.status(204).send({});
  });
};
var filterDocs = function(edocs) {
  var len = edocs.length;
  //do not send full content
  for (var i = 0 ; i < len; i++){
    edocs[i].content = null;
  }
};

/**
 * List of Edocs
 */
var _search = function(req, res, next) {
  var createQuery = function() {
    var q = {}, startDate, endDate;

    if (req.query.category) {
      q.category = req.query.category;
    }
    if (req.query.serviceType) {
      q.serviceType = req.query.serviceType;
    }

    if (req.query.keywords) {
      q.title = new RegExp(req.query.keywords, 'i');
    }

    if (req.query.startDate) {
      startDate = new Date(req.query.startDate);
      startDate.setHours(0, 0, 0, 0);
    }

    if (req.query.endDate) {
      endDate = new Date(req.query.endDate);
      endDate.setDate(endDate.getDate() + 1);
      endDate.setHours(0, 0, 0, 0);
    }

    if (req.query.startDate && !req.query.endDate) {
      q.createdDate = {$gte: startDate};
    }

    if (!req.query.startDate && req.query.endDate) {
      q.createdDate = {$lt: endDate};
    }

    if (req.query.startDate && req.query.endDate) {
      q.createdDate = {$gte: startDate, $lt: endDate};
    }
    if (req.query.tournament) {
      q.tournament = req.query.tournament;
    }
    if (req.query.team) {
      q.team = req.query.team;
    }
    if (req.query.club) {
      q.club = req.query.club;
    } 
    // Only allow backend users to view draft and inactive edocs 
    if (req.query.status) {
      q.status = req.query.status;
      
    } 
    return Edoc.find(q);
  };

  var ipage = req.query.page ? req.query.page : 1;
  var iperPage = req.query.limit ? req.query.limit : perPage;
  var paginator = paginatorService(ipage, iperPage);
  paginator.createPaginationQuery(createQuery())
      .sort(req.query.sort ? req.query.sort.replace(',', ' ') : '-ranking -createdDate')
        .populate('addedBy', 'displayName imagePath').exec(function(err, edocs) {
          if (err) return next(err);
          filterDocs(edocs);

          paginator.renderResponse(createQuery(), edocs, res);
        });
};

var _listByCategory = function(req, res, next) {
  console.log('_listByCategory');

  var ipage = req.query.page ? req.query.page : 1;
  var iperPage = req.query.limit ? req.query.limit : perPage;
  var paginator = paginatorService(ipage, iperPage);
  var q = {category: 'news'};
  
  // Allow frontend users can view only published edocs
  q.status = edocCons.STATUS_PUBLISHED;
  if (req.query.category)
      q.category = req.query.category;

  paginator.createPaginationQuery(Edoc.find(q))
      .sort('-createdDate')
        .populate('addedBy', 'displayName').exec(function(err, edocs) {
          if (err) return next(err);
          filterDocs(edocs);

          paginator.renderResponse(Edoc.find(q), edocs, res);
        });
};

/**
 * List of Edocs
 */
exports.search = function(req, res, next) {
  req.query.status = edocCons.STATUS_PUBLISHED;
  return _search(req, res, next);
};
exports.listByCategory = function(req, res, next) {

  _listByCategory(req, res, next);
};
exports.listNews = function(req, res, next) {
  req.params.category = 'news';
  _listByCategory(req, res, next);
};
exports.listStories = function(req, res, next) {
  req.params.category = 'story';
  _listByCategory(req, res, next);
};
exports.listDocs = function(req, res, next) {
  req.params.category = 'doc';
  _listByCategory(req, res, next);
};

var _topByCategory = function(category, res, next) {
  var q = {category: category};
  
  // Allow frontend users can view only published edocs
  q.status = edocCons.STATUS_PUBLISHED;
  Edoc.find(q).limit(4)
        .sort('-ranking -createdDate').populate('addedBy', 'displayName').exec(function(err, edocs) {
          if (err) return next(err);
          filterDocs(edocs);

          res.jsonp(edocs);
        });
};
exports.recentNews = function(req, res, next) {
  _topByCategory('news', res, next);

};

exports.recentStories = function(req, res, next) {
  _topByCategory('story', res, next);
};

exports.recentDocs = function(req, res, next) {
  _topByCategory('doc', res, next);
};
 

var _DocsOfTournament = function(req, res, next) { 
  if(!req.params.tournamentId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.tournament = req.params.tournamentId; 
  
  return _search(req, res, next); 
};

exports.managedDocsOfTournament = function(req, res, next) { 
  if(!req.params.tournamentId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.tournament = req.params.tournamentId;
  req.query.status = null; 
  
  return _DocsOfTournament(req, res, next); 
};

exports.listDocsOfTournament = function(req, res, next) { 
  if(!req.params.tournamentId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.tournament = req.params.tournamentId;
  req.query.status = edocCons.STATUS_PUBLISHED; 
  
  return _DocsOfTournament(req, res, next); 
};


exports.listDocsOfTeam = function(req, res, next) {
  if(!req.params.teamtId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.team = req.params.teamtId;
  if(!req.params.statue)
    req.query.status = req.params.statue;
   
  return _search(req, res, next);  
};


exports.listDocsOfClub = function(req, res, next) {
  
  if(!req.params.clubId)
    return res.status(400).send({message: 'invalid_req_data'});
  req.query.club = req.params.clubId;
  if(!req.params.statue)
    req.query.status = req.params.statue;
  
  req.query.status = edocCons.STATUS_PUBLISHED;
  return _search(req, res, next);  
};


/**
 * Edoc middleware
 */
exports.edocById = function(req, res, next, id) {
  Edoc.findById(id).populate(populateOpts.paths).exec(function(err, edoc) {
    if (err) return next(err);
    if (!edoc) {
      return res.status(404).sendMessage('not_found');
    }
    req.edoc = edoc ;
    next();
  });
};




/**
 * Create a Photo
 */

exports.fileUpload = [
  middlewares.authentication,
  middlewares.requiredFields(['type']),
  function(req, res, next) {

    if (!req.body.id) {
      return res.status(400).send({
        message: 'Param id is missing'
      });
    }

    if (req.body.id && !utils.validateObjectId(req.body.id)) {
      return res.status(404).sendMessage('not_found');
    }

    var loadMiddleware;

    switch(req.body.type)
    {
      case 'oclub':
        loadMiddleware = require(path.resolve('./modules/oclubs/server/controllers/oclubs.server.controller')).oclubByID;
        break;
      case 'oteam':
        loadMiddleware = require(path.resolve('./modules/oteams/server/controllers/oteams.server.controller')).oteamByID;
        break;
      case 'otournament':
        loadMiddleware = require(path.resolve('./modules/otournaments/server/controllers/otournaments.server.controller')).tournamentByID;
        break;
      default:
        return res.status(400).send({
          message: 'Invalid publisherType!'
        });
    }

    loadMiddleware(req, res, next, req.body.id);
  },
  function(req, res, next) {
    var policies;

    switch(req.body.type)
    {
      case 'oclub':
        policies = require(path.resolve('./modules/oclubs/server/policies/oclubs.server.policy'));
        break;
      case 'oteam':
        policies = require(path.resolve('./modules/oteams/server/policies/oteams.server.policy'));
        break;
      case 'otournament':
        policies = require(path.resolve('./modules/otournaments/server/policies/otournaments.server.policy'));
        break;
      default:
        return res.status(400).send({
          message: 'Invalid publisherType!'
        });
    }

    var result = policies.isGranted(req);

    var handleBoolean = function(result) {
      if (!result) {
        return res.status(403).sendMessage('forbidden');
      }
      next();
    };

    if (typeof result === 'boolean') {
      handleBoolean(result);
    } else if (typeof result.then === 'function') {
      // Result is a promise
      result.then(function(bool) {
        handleBoolean(bool);
      }, next);
    }
  },
  function(req, res, next) {
    var today = new Date();
    var filePath = req.body.type + '/' +
        today.getFullYear() + '/' +
        (today.getMonth() + 1) + '/' +
        today.getDate();
    var fileDir = path.resolve(config.fileUpload.rootDirectory + '/' + filePath);

    var createFileDir = function() {
      return new Promise(function(resolve, reject) {
        mkdirp(fileDir, function(err) {
          if (err) return reject(err);
          resolve();
        });
      });
    };

    var urlPaths = [];
    createFileDir()
        .then(function() {
          var files = [];
          Object.keys(req.files).forEach(function(file, index) {
            var document = req[req.body.type], extension = mime.extension(req.files[file].mimetype);
            extension = '.' + extension;
            var name = Date.now() + '_' + index +'_'+ nameGenerator.generate(req.body.type, document, null, extension);
            files.push({name: name, key: file});
            var urlPath = config.fileUpload.rootUrl + '/' + filePath + '/' + name;
            urlPaths.push(urlPath);
          });

          var filePromises = [];
          files.forEach(function(file) {
            fs.createReadStream(path.resolve(req.files[file.key].path))
                .pipe(fs.createWriteStream(path.join(fileDir, file.name)));
            filePromises.push(Promise.resolve());
          });

          return Promise.all(filePromises);
        })
        .then(function(result) {
          res.status(200).send({message: req.translate('image_upload_success'), paths: urlPaths});
        }).catch(next);
  }
];
