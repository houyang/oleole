'use strict';

/**
 * Update a document
 * @param model
 * @param q
 * @param fields
 * @param number
 */

exports.updateStatistics = function (model, q, fields, number) {
  var update = {$inc:{}};
  if(typeof fields === 'string') {
    update.$inc[fields] = number;
    /**
     * check for decrement
     * only update the field if the field current value is greater than or equal to the value to be decremented
     * e.g gameCount = 1, decrementBy = -1, abs(-1) >= 1 so decrement.
     * gameCount = 0, decrementBy = -1, abs(-1) not >=1 0 so do not decrement
     */
     
    if(number < 0) {
      q[fields] = {$gte: Math.abs(number)};
    }
  } else {
    // fields format {key: value, key2: value2}
    Object.keys(fields).forEach(function(key) {
      update.$inc[key] = fields[key];
      //check for decrement
      if(fields[key] < 0) {
        q[key] = {$gte: Math.abs(fields[key])};
      }
    });
  }

  model.update(q, update, {new: true, multi: true}, function(err, document){
    if(err) console.log(err); 
    //console.log(model.modelName + ' statistics updated');
  });
};