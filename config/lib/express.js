'use strict';

/**
 * Module dependencies.
 */
var config = require('../config'),
  express = require('express'),
  subdomain = require('express-subdomain'),
  morgan = require('morgan'),
  bodyParser = require('body-parser'),
  session = require('express-session'),
  MongoStore = require('connect-mongo')(session),
  multer = require('multer'),
  favicon = require('serve-favicon'),
  compress = require('compression'),
  methodOverride = require('method-override'),
  cookieParser = require('cookie-parser'),
  helmet = require('helmet'),
  passport = require('passport'),
  flash = require('connect-flash'),
  consolidate = require('consolidate'),
  swig = require('swig'),
  errorhandler = require('errorhandler'),
  wechat = require('wechat'),
  i18n = require('i18n'),
  accepts = require('accepts'),
  Promise = require('promise'),
  path = require('path'),
  responseBuilder = require(path.resolve('./modules/core/server/response-builders/aggregate-builder')),
  validationErrorHandler = require(path.resolve('./modules/core/server/controllers/errors.server.controller')),
  coreController = require(path.resolve('./modules/core/server/controllers/core.server.controller')),
  errorsController = require(path.resolve('./modules/core/server/controllers/errors.server.controller'));

var tournamentController = require(path.resolve('./modules/otournaments/server/controllers/otournaments.server.controller'));
var teamController = require(path.resolve('./modules/oteams/server/controllers/oteams.server.controller'));
var clubController = require(path.resolve('./modules/oclubs/server/controllers/oclubs.server.controller'));


/**
 * Initialize local variables
 */
module.exports.initLocalVariables = function(app) {
  // Setting application local variables
  app.locals.title = config.app.title;
  app.locals.description = config.app.description;
  app.locals.keywords = config.app.keywords;
  app.locals.googleAnalyticsTrackingID = config.app.googleAnalyticsTrackingID;
  app.locals.facebookAppId = config.facebook.clientID;
  app.locals.jsFiles = config.files.client.js;
  app.locals.env = process.env.NODE_ENV;
  app.locals.cssFiles = config.files.client.css;

  // Pretty-print json
  app.set('json spaces', 4);

  // Passing the request url to environment locals
  app.use(function(req, res, next) {
    res.locals.host = req.protocol + '://' + req.hostname;
    res.locals.url = req.protocol + '://' + req.headers.host + req.originalUrl;
    next();
  });
};

/**
 * Initialize application middleware
 */
module.exports.initMiddleware = function(app) {
  // Showing stack errors
  app.set('showStackError', true);

  // Enable jsonp
  app.enable('jsonp callback');

  app.use(require('express-domain-middleware'));

  // Should be placed before express.static
  app.use(compress({
    filter: function(req, res) {
      return (/json|text|javascript|css/).test(res.getHeader('Content-Type'));
    },
    level: 9
  }));

  // Initialize favicon middleware
  app.use(favicon('./modules/core/client/img/brand/favicon.ico'));

  // Environment dependent middleware
  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
    // Enable logger (morgan)
    app.use(morgan('dev'));
    // Only use in development
    app.use(errorhandler());
    // Disable views cache
    app.set('view cache', false);
  } else if (process.env.NODE_ENV === 'production') {
    app.locals.cache = 'memory';
  }

  // Request body parsing middleware should be above methodOverride
  app.use(bodyParser.urlencoded({
    extended: true
  }));
  app.use(bodyParser.json());
  app.use(methodOverride());

  // Add the cookie parser and flash middleware
  app.use(cookieParser());
  app.use(flash());

  // Add multipart handling middleware
  app.use(multer());

  //Wechat
  app.use('/api/wechats',
    wechat(config.wechat.token, function(req, res, next) {
      next();
    }));
};

/**
 * Configure view engine
 */
module.exports.initViewEngine = function(app) {
  // Set swig as the template engine
  app.engine('server.view.html', consolidate[config.templateEngine]);

  // Set views path and view engine
  app.set('view engine', 'server.view.html');
  app.set('views', './');
};

/**
 *
 */
module.exports.configureTranslation = function(app) {
  swig.setFilter('translate', require(path.resolve('./modules/core/server/services/swig/filter/translate')));

  var mustache = require('i18n/node_modules/mustache');
  mustache.escape = function(value) {
    return value;
  };

  app.use(function(req, res, next) {

    req.getLanguage = function() {
      if (req.language) return req.language;

      if (req.user) {
        req.language = req.user.getLang();
      } else {
        req.language = accepts(req).language(['zh', 'en']);
        if (!req.language) req.language = 'zh';
      }

      return req.language;
    };

    // Translate to the language of the authenticated user
    req.translate = function(id, variables) {
      return i18n.__({phrase: id, locale: req.getLanguage()}, variables);
    };
    res.sendMessage = function(id, variables) {
      return res.send({message: req.translate(id, variables)});
    };

    res.sendValidationMessage = function(err) {
      if (err.name === 'ValidationError') {
        for (var prop in err.errors) {
          err = err.errors[prop];
          break;
        }
      }

      if (!err.message) return next(err);

      return res.sendMessage(err.message, err);
    };

    // Sends an array of failed validation messages
    res.sendValidationMessages = function(err) {
      return res.send({messages: Object.keys(err.errors).map(function(prop) {
        return req.translate(err.errors[prop].message, err.errors[prop]);
      })});
    };

    // Sends an object(key-value pairs) of failed validation messages
    res.sendValidationErrors = function(err) {
      var errors = {};
      for (var field in err.errors) {
        errors[field] = req.translate(err.errors[field].message, err.errors[field]);
      }
      return res.send({errors: errors});
    };
    next();
  });
};

/**
 * Configure Express session
 */
module.exports.initSession = function(app, db) {
  // Express MongoDB session storage
  app.use(session({
    saveUninitialized: true,
    resave: true,
    secret: config.sessionSecret,
    store: new MongoStore({
      mongooseConnection: db.connection,
      collection: config.sessionCollection
    })
  }));
};

/**
 * Invoke modules server configuration
 */
module.exports.initModulesConfiguration = function(app, db) {
  config.files.server.configs.forEach(function(configPath) {
    require(path.resolve(configPath))(app, db);
  });

  config.files.server.modules.forEach(function(modulePath) {
    require(path.resolve(modulePath));
  });

};

/**
 * Configure Helmet headers configuration
 */
module.exports.initHelmetHeaders = function(app) {
  // Use helmet to secure Express headers
  app.use(helmet.xframe());
  app.use(helmet.xssFilter());
  app.use(helmet.nosniff());
  app.use(helmet.ienoopen());
  app.disable('x-powered-by');
};

/**
 * Configure the modules static routes
 */
module.exports.initModulesClientRoutes = function(app) {
  // Setting the app router and static folder
  app.use('/', express.static(path.resolve('./public')));

  // Globbing static routing
  config.folders.client.forEach(function(staticPath) {
    app.use(staticPath.replace('/client', ''), express.static(path.resolve('./' + staticPath)));
  });
};

/**
 * Configure the modules ACL policies
 */
module.exports.initModulesServerPolicies = function(app) {
  // Globbing policy files
  config.files.server.policies.forEach(function(policyPath) {
    require(path.resolve(policyPath)).invokeRolesPolicies();
  });
};

/**
 * Configure the modules server routes
 */
module.exports.initModulesServerRoutes = function(app) {
  // Globbing routing files
  config.files.server.routes.forEach(function(routePath) {
    require(path.resolve(routePath))(app);
  });
};
/**
 * Configure the modules server routes
 */
module.exports.initAdminModulesServerRoutes = function(app) {
  // Globbing admin routing files
  config.files.server.adminRoutes.forEach(function(routePath) {
    require(path.resolve(routePath))(app);
  });
};

/**
 * Configure the final app routes if not matched by the modules routes
 */
module.exports.initFinalRoutes = function(app) {
  app.use('/api', errorsController.apiErrors);

  app.use(errorsController.redirectToServerError);

  // Assume 404 since no middleware responded for API
  app.use('/api', errorsController.noApiMiddlewareResponded);

  app.route('/*').get(coreController.renderIndex);

  // Assume 404 since no middleware responded
  app.use(errorsController.noMiddlewareResponded);
};

/**
 * Initialize the Express application
 */
module.exports.init = function(db) {
  /**
   * Override the express response send method
   * to automatically convert mongoose object to response object
   * using response builder
   */
  var sendResponse = express.response.send;
  express.response.send = function(obj) {
    var _this = this, p;
    if (obj && obj.constructor.name === 'model') {
      p = Promise.resolve(responseBuilder.build(obj, _this.req));
    } else if (Array.isArray(obj) && obj[0].constructor.name === 'model') {
      p = Promise.all(obj.map(function(o) {
        return responseBuilder.build(o, _this.req);
      }));
    } else {
      return sendResponse.call(_this, obj);
    }

    p.then(function(result) {
      sendResponse.call(_this, result);
    });
  };

  // Initialize express app
  var app = express();

  // Initialize local variables
  this.initLocalVariables(app);

  // Initialize Express middleware
  this.initMiddleware(app);

  // Initialize Express view engine
  this.initViewEngine(app);

  // Initialize server-side translation
  this.configureTranslation(app);

  // Initialize Express session
  this.initSession(app, db);

  // Initialize Modules configuration
  this.initModulesConfiguration(app);

  // Initialize Helmet security headers
  this.initHelmetHeaders(app);

  // Initialize modules static client routes
  this.initModulesClientRoutes(app);

  // Initialize modules server authorization policies
  this.initModulesServerPolicies(app);

  // Initialize modules server routes
  this.initModulesServerRoutes(app);

  return app;
};

/**
 * Initialize the Express application for user server app
 */
module.exports.initUserApp = function(db) {
  // Initialize express app
  var app = this.init(db);

  var tournamentRouter = express.Router();
  var teamRouter = express.Router();
  var clubRouter = express.Router();

  tournamentRouter.get('/', coreController.renderTournament);
  teamRouter.get('/', teamController.oteamByCode, coreController.renderTeam);
  clubRouter.get('/', clubController.oclubByCode, coreController.renderClub);

  //subdomains
  app.use(subdomain('tournaments', tournamentRouter));
  app.use(subdomain('teams', teamRouter));
  app.use(subdomain('clubs', clubRouter));

  this.initFinalRoutes(app);

  return app;
};

/**
 * Initialize the Express application for admin server app
 */
module.exports.initAdminApp = function(db) {

  console.log('initAdmin');
  // Initialize express app
  var app = this.init(db);

  // Initialize modules server routes
  this.initAdminModulesServerRoutes(app);

  this.initFinalRoutes(app);

  return app;
};
