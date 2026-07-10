const curatedTemplates = require('../shared/curated-templates.cjs');

const STORAGE_KEYS = {
  profile: 'poseboard.profile',
  templates: 'poseboard.templates',
  drafts: 'poseboard.drafts'
};

function readJSON(key, fallback) {
  try {
    const value = wx.getStorageSync(key);
    return value || fallback;
  } catch (error) {
    console.warn(`read storage failed: ${key}`, error);
    return fallback;
  }
}

function writeJSON(key, value) {
  wx.setStorageSync(key, value);
}

function getProfile() {
  return readJSON(STORAGE_KEYS.profile, null);
}

function saveProfile(profile) {
  writeJSON(STORAGE_KEYS.profile, profile);
}

function getTemplates() {
  return readJSON(STORAGE_KEYS.templates, []);
}

function saveTemplates(templates) {
  writeJSON(STORAGE_KEYS.templates, templates);
}

function getDrafts() {
  return readJSON(STORAGE_KEYS.drafts, []);
}

function saveDrafts(drafts) {
  writeJSON(STORAGE_KEYS.drafts, drafts);
}

function getCuratedTemplates() {
  return curatedTemplates;
}

module.exports = {
  STORAGE_KEYS,
  getProfile,
  saveProfile,
  getTemplates,
  saveTemplates,
  getDrafts,
  saveDrafts,
  getCuratedTemplates
};
