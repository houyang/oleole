'use strict';

/**
 * Module dependencies.
 */
var should = require('should'),
  mongoose = require('mongoose'),
  Promise = require('promise'),
  State = mongoose.model('State'),
  City = mongoose.model('City'),
  District = mongoose.model('District'),
  Location = mongoose.model('Location'),
  path = require('path'),
  statesData = require(path.resolve('./data/location-states-chn.json')),
  citiesData = require(path.resolve('./data/location-cities-chn.json')),
  districtsData = require(path.resolve('./data/location-districts-chn.json')),
  locationCtrl = require('../../server/controllers/locations.server.controller');

/**
 * Globals
 */
var countryName = 'CHN',
  stateName = '山东省',
  cityName = '济南市',
  districtName = '历下区',
  address = null;
/**
 * Unit tests
 */
describe('Location Controller Unit Tests:', function() {
  before(function() {
    this.timeout(20000);
    var cities = citiesData.map(function(city) {
      if(!city.state) {
        throw new Erro('no state name');
      }
      var doc = new City({state: city.state.$oid, city: city.city, _id: city._id.$oid});
      return doc.save();
    });
    var states = statesData.map(function(state, index) {

      var doc = new State({state: state.state, country: state.country, _id: state._id.$oid});
      return doc.save();
    });
    var districts = districtsData.map(function(district) {
      var doc = new District({district: district.district, city: district.city.$oid, _id: district._id.$oid});
      return doc.save();
    });

    return Promise.all([Location.remove({}), State.remove({}), City.remove({}), District.remove({})])
        .then(function() {
          return Promise.all(states.concat(cities).concat(districts));
        }).catch(function(err) {
      return err;
    });
  });

  describe('Method createLocation', function() { 
    var undefinedCountry, undefinedState;
    it('should allow to save a location with undefined state name', function(done) {
      locationCtrl.createLocation(countryName, undefinedState, null, null, function(err,address){
        address.should.have.property('country', 'CHN');
        address.should.have.property('_id');
        done();
      });
    });

    it('should allow to save a location without country ', function(done) {
      locationCtrl.createLocation(null, null, null, null, function(err,address){
        address.should.have.property('country', 'CHN');
        address.should.have.property('_id');
        done();
      });
    });

    it('should allow to save a location with same country only twice', function(done) {
      locationCtrl.createLocation(countryName, null, null, null, function(err,address){
        address.should.have.property('country', 'CHN');
        address.should.have.property('_id');

        locationCtrl.createLocation(countryName, null, null, null, function(err,address){
          address.should.have.property('country', 'CHN');
          address.should.have.property('_id');
          done();
        });
      });
    });

    it('should allow to save location with country  and invalid state 山东, ignor the state', function(done) {
      locationCtrl.createLocation(countryName, '山东1', null, null, function(err,address){
        address.should.have.property('country', countryName);
        address.should.have.property('state');
        address.should.not.have.property('state', '山东1');
        address.should.have.property('_id');
        should.not.exist(err);
        done();
      });
    });

    it('should allow to save location with country state 山东省 city  ignore invalid city', function(done) {
      locationCtrl.createLocation(countryName, stateName, 'nosuchcity', districtName, function(err,address){
        should.not.exist(err);
        address.should.have.property('country', countryName);  
        address.should.have.property('state');   
        address.state.should.have.property('state', stateName);   
        address.should.have.property('city');    
        address.should.not.have.property('city', 'nosuchcity');    
        address.should.have.property('_id');   
        done(); 
      });
    });


    it('should allow to save location with country state 山东省 city ignore invalid district', function(done) {
      locationCtrl.createLocation(countryName, stateName, cityName, 'noSuchDistrict', function(err,address){
        should.not.exist(err);
        address.should.have.property('country', countryName);
        address.should.have.property('state');
        address.state.should.have.property('state', stateName);
        address.should.have.property('city');
        address.city.should.have.property('city', cityName);
        address.should.have.property('district');
        address.should.not.have.property('district', 'noSuchDistrict');
        address.should.have.property('_id');
        done();
      });
    });

    it('should allow to save location with country  and prefix matched state 山东, match the state', function(done) { 
      locationCtrl.createLocation(countryName, '山东', null, null, function(err,address){
        address.should.have.property('country', countryName);  
        address.should.have.property('state');    
        address.state.should.have.property('state', stateName);
        address.should.have.property('_id');  
        should.not.exist(err);
        done(); 
      });
    });

    it('should allow to save location with country state 山东省', function(done) {
      locationCtrl.createLocation(countryName, stateName, null, null, function(err,address){
        should.not.exist(err);
        address.should.have.property('country', countryName);
        address.should.have.property('state');
        address.state.should.have.property('state', stateName);
        address.should.have.property('_id');
        done();
      });
    });

    it('should allow to save location with country state 山东省 city', function(done) {
      locationCtrl.createLocation(countryName, stateName, cityName, null, function(err,address){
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

    it('should allow to save location with country state 山东省 city district', function(done) {
      locationCtrl.createLocation(countryName, stateName, cityName, districtName, function(err,address) {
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

  after(function() {
    return Promise.all([Location.remove({}), State.remove({}), City.remove({}), District.remove({})]);
  });
});
