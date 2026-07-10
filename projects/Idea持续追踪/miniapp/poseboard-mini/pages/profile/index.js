const { getProfile, getTemplates, getDrafts } = require('../../utils/storage');
const { summarizeTags } = require('../../utils/view-models');

Page({
  data: {
    profile: null,
    templateCount: 0,
    draftCount: 0
  },

  onShow() {
    const profile = getProfile();
    this.setData({
      profile: profile ? {
        ...profile,
        styleText: summarizeTags(profile.preferredStyles),
        sceneText: summarizeTags(profile.frequentScenes),
        outfitText: summarizeTags(profile.outfitKeywords),
        poseText: summarizeTags(profile.posePreferences)
      } : null,
      templateCount: getTemplates().length,
      draftCount: getDrafts().length
    });
  },

  editProfile() {
    wx.navigateTo({ url: '/pages/onboarding/index' });
  },

  goImport() {
    wx.navigateTo({ url: '/pages/import/index' });
  }
});
