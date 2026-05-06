"use strict";

const {
  fetchDailyPanchang,
  manualFetchPanchang,
} = require("./panchangFunction");

const {
  fetchDailyHoroscope,
  manualFetchHoroscope,
} = require("./horoscopeFunction");

const {
  manualFetchKundli,
} = require("./kundliFunction");

const {
  fetchDailyPanchangAdvanced,
  manualFetchPanchangAdvanced,
} = require("./panchangAdvancedFunction");

exports.fetchDailyPanchang = fetchDailyPanchang;
exports.manualFetchPanchang = manualFetchPanchang;

exports.fetchDailyHoroscope = fetchDailyHoroscope;
exports.manualFetchHoroscope = manualFetchHoroscope;

exports.manualFetchKundli = manualFetchKundli;

exports.fetchDailyPanchangAdvanced = fetchDailyPanchangAdvanced;
exports.manualFetchPanchangAdvanced = manualFetchPanchangAdvanced;
