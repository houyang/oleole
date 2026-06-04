'use strict';

//Time Preference service
angular.module('core').service('TimePrefService',
    [function() {
      var dayList = [
          {dayName: 'WD1',value: 'T1'},
          {dayName: 'WD2',value: 'T2'},
          {dayName: 'WD3',value: 'T3'},
          {dayName: 'WD4',value: 'T4'},
          {dayName: 'WD5',value: 'T5'},
          {dayName: 'WD6',value: 'T6'},
          {dayName: 'WD7',value: 'T7'}
      ];
      var timeList = [
          {timeName: 'TAM',value: 'A'},
          {timeName: 'TPM',value: 'P'},
          {timeName: 'TEM',value: 'E'}
      ];
      var scheduleTypeList = [
          {name: 'vScheduleFlex', value: 'FLEX'},
          {name: 'vScheduleSpec', value: 'SPEC'}
      ];
      var startTimeList = [

          {timeName: '8:00am',value: 8},
          {timeName: '8:30am',value: 8.5},
          {timeName: '9:00am',value: 9},
          {timeName: '9:30am',value: 9.5},
          {timeName: '10:00am',value: 10},
          {timeName: '10:30am',value: 10.5},
          {timeName: '11:00am',value: 11},
          {timeName: '11:30am',value: 11.5},

          {timeName: '12:00pm',value: 12},
          {timeName: '12:30pm',value: 12.5},
          {timeName: '13:00pm',value: 13},
          {timeName: '13:30pm',value: 13.5},
          {timeName: '14:00pm',value: 14},
          {timeName: '14:30pm',value: 14.5},
          {timeName: '15:00pm',value: 15},
          {timeName: '15:30pm',value: 15.5},
          {timeName: '16:00pm',value: 16},
          {timeName: '16:30pm',value: 16.5},
          {timeName: '17:00pm',value: 17},
          {timeName: '17:30pm',value: 17.5},

          {timeName: '18:00pm',value: 18},
          {timeName: '18:30pm',value: 18.5},
          {timeName: '19:00pm',value: 19},
          {timeName: '19:30pm',value: 19.5},
          {timeName: '20:00pm',value: 20},
          {timeName: '20:30pm',value: 20.5},
          {timeName: '21:00pm',value: 21},
          {timeName: '21:30pm',value: 21.5},

          {timeName: '22:00pm',value: 22},
          {timeName: '22:30pm',value: 22.5},
          {timeName: '23:00pm',value: 23},
          {timeName: '23:30pm',value: 23.5},

          {timeName: '0:30am',value: 0.5},
          {timeName: '1:00am',value: 1},
          {timeName: '1:30am',value: 1.5},
          {timeName: '2:00am',value: 2},
          {timeName: '2:30am',value: 2.5},
          {timeName: '3:00am',value: 3},
          {timeName: '3:30am',value: 3.5},
          {timeName: '4:00am',value: 4},
          {timeName: '4:30am',value: 4.5},
          {timeName: '5:00am',value: 5},
          {timeName: '5:30am',value: 5.5},

          {timeName: '6:00am',value: 6},
          {timeName: '6:30am',value: 6.5},
          {timeName: '7:00am',value: 7},
          {timeName: '7:30am',value: 7.5}

      ];
      function getTimeList() {
        return timeList;
      }
      function getScheduleTypeList() {
        return scheduleTypeList;
      }
      function getStartTimeList() {
        return startTimeList;
      }
      function getDayList() {
        return dayList;
      }

      function prepareTimePrefQuery(adv, options) {
        options = options || {};
        if (adv.timelist && adv.daylist) {
          var prefTimes = [];
          if (!options.timeOnly) {
            adv.daylist.forEach(function(day) {
              adv.timelist.forEach(function(time) {
                prefTimes.push(day + time);
              });
            });
            return prefTimes;
          }

          adv.timelist.forEach(function(time) {
            prefTimes.push(time);
          });
          return prefTimes;
        }
      }

      return {
        prepareTimePrefQuery: prepareTimePrefQuery,
        getTimeList: getTimeList,
        getStartTimeList: getStartTimeList,
        getScheduleTypeList: getScheduleTypeList,
        getDayList: getDayList
      };
    }]
);
