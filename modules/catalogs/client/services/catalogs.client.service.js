'use strict';

//Catalogs service used to communicate Catalogs REST endpoints
angular.module('catalogs').factory('Catalogs', ['$resource',
    function($resource) {
      return $resource('api/catalogs/:catalogId', {catalogId: '@_id'
        }, {
          update: {
            method: 'PUT'
          }
        });
    }
]);
angular.module('catalogs').service('MetaDataService', [
    function() {

      this.getStatusList = function() {

        return ['active','created','expired','deactive'];
      };

      this.getServiceStatusList = function() {
        return ['started','created','completed','cancelled','abandoned'];
      };

      this.vserviceList = function() {
        var vsl = ['S01',
        'S02',
        'S03',
        'S04',
        'S05',
        'S06',
        'S07',
        'S08',
        'S09',
        'S10',
        'S11',
        'S12',
        'S13',
        'S15',
        'S16',
        'S17',
        'S14',
        'S18'];

        return vsl;
      };
      this.vtServiceList = function() {
        var vsl = ['S00',
                                'S01',
        'S02',
        'S03',
        'S04',
        'S05',
        'S06',
        'S07',
        'S08',
        'S09',
        'S10',
        'S11',
        'S12',
        'S13',
        'S15',
        'S16',
        'S17'];

        return vsl;
      };
      this.vSkillList = function() {
        var vsl = ['K01',
        'K02',
        'K03',
        'K04',
        'K05',
        'K06',
        'K07',
        'K08',
        'K09',
        'K10',
        'K11',
        'K12',
        'K13',
        'K14',
        'K15',
        'K16',
        'K17',
        'K18',
        'K19',
        'K20',
        'K21',
        'K22',
        'K98'];
        return vsl;
      };
      this.vActivityTypeList = function() {
        var vatl = ['AA',
        'AB',
        'AC',
        'AD',
        'AE',
        'AF',
        'AG'];
        return vatl;
      };

      this.vActivityList = function() {
        var val = [
        'AAA',
        'AAB',
        'AAC',
        'AAC',

        'ABA',
        'ABB',
        'ABC',
        'ABD',

        'ACA',
        'ACB',
        'ACC',
        'ACD',

        'ADA',
        'ADB',
        'ADC',
        'ADD',

        'AEA',
        'AEB',
        'AEC',
        'AED',

        'AFA',
        'AFB',
        'AFC',
        'AFD',

        'AGA',
        'AGB',
        'AGC',
        'AGD'
        ];
        return val;
      };
    }]
);

