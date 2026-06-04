'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  State = mongoose.model('State'),
  City = mongoose.model('City'),
  District = mongoose.model('District'),
  Location = mongoose.model('Location');

/**
 * Globals
 */
var countryName = 'CHN',
  stateName = '山东省',
  cityName = '济南',
  districtName = '历下区';
var address = null;
/**
 * Unit tests
 */
describe('Location Model Unit Tests:', function() {
  describe('Method save', function() { 

    it('should allow to save a location without country ', function(done) {
      address = new Location({}); 
      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', 'CHN');  
        address.should.have.property('_id');  
        done(); 
      })
    });

    it('should allow to save a location with country only', function(done) {
      address = new Location({country: countryName}); 
      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('_id');  
        done(); 
      })
    });

    it('should allow to save another location with the same country only', function(done) {
      address = new Location({country: countryName}); 
      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('_id');  
        done(); 
      });

      var address1 = new Location({country: countryName}); 
      address1.save(function(err){
        should.not.exist(err);
        address1.should.have.property('country', countryName);  
        address1.should.have.property('_id');  
        address1._id.should.not.equals(address._id);  
        done(); 
      });
    });
  });

  describe('Method newLocation save', function() {
    it('should allow to save a location without country', function(done) {
      address = Location.newLocation(null);  
      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('_id');  
        done(); 
      });
    });

    it('should allow to save a location with country only', function(done) {
      address = Location.newLocation(countryName); 
      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('_id');  
        done(); 
      });
    });

    it('should allow to save location with country state ', function(done) { 
      address = Location.newLocation(countryName, stateName);
      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('state');   
        address.state.should.have.property('state', stateName);   
        address.should.have.property('_id');  
        done(); 
      });
    });
 
    it('should allow to add location with country state city ', function(done) { 
      address = Location.newLocation(countryName, stateName, cityName);  

      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('state');   
        address.state.should.have.property('state', stateName);   
        address.should.have.property('city');   
        address.city.should.have.property('city', cityName);   
        address.should.have.property('_id');  
        done(); 
      });
    });

    it('should allow to add location with country state city district ', function(done) { 
      address = Location.newLocation(countryName, stateName, cityName, districtName); 

      address.save(function(err){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('state');   
        address.state.should.have.property('state', stateName);   
        address.should.have.property('city');   
        address.city.should.have.property('city', cityName);   
        address.should.have.property('district');   
        address.district.should.have.property('district', districtName);   
        address.should.have.property('_id');  
        done(); 
      });
    });
  });
});
