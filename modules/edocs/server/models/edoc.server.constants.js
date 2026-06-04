'use strict';

function define(name, value) {
  Object.defineProperty(exports, name, {
    value: value,
    enumerable: true
  });
}

// publisher types
define('PUBLISHER_SITE', 'site');
define('PUBLISHER_CLUB', 'club');
define('PUBLISHER_TEAM', 'team');
define('PUBLISHER_TOURNAMENT', 'tournament'); 
define('PUBLISHER_TYPES', ['club', 'team','tournament', 'site']);

// Define content category: 'news', 'doc', 'story'
define('CATEGORY_NEWS', 'news');
define('CATEGORY_DOC', 'doc');
define('CATEGORY_STORY', 'story'); 
define('EDOC_CATEGORIES', ['news', 'doc', 'story']);

//edoc status:'draft', 'published', 'inactive'
define('STATUS_DRAFT', 'draft');
define('STATUS_PUBLISHED', 'published');
define('STATUS_INACTIVE', 'inactive');
define('EDOC_STATUS', ['draft', 'published', 'inactive']);


//content type 'doc', 'video', 'audio', 'image'
define('CONTENT_DOC', 'doc'); 
define('CONTENT_VIDEO', 'video'); 
define('CONTENT_AUDIO', 'audio'); 
define('CONTENT_IMAGE', 'image'); 
define('CONTENT_TYPES', ['doc', 'video', 'audio', 'image']);

//source types:'internal', 'external'
define('SOURCE_INTERNAL', 'internal');
define('SOURCE_EXTERNAL', 'external');
define('SOURCE_TYPES', ['internal', 'external']);
 

define('EDOC_SELECT_FIELDS', 'title content author contentPath content summary imagePath tags');
