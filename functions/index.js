"use strict";

const {
  fetchDailyPanchang,
  manualFetchPanchang,
} = require("./panchangFunction");

const {
  fetchDailyHoroscope,
  manualFetchHoroscope,
} = require("./horoscopeFunction");

exports.fetchDailyPanchang = fetchDailyPanchang;
exports.manualFetchPanchang = manualFetchPanchang;

exports.fetchDailyHoroscope = fetchDailyHoroscope;
exports.manualFetchHoroscope = manualFetchHoroscope;
