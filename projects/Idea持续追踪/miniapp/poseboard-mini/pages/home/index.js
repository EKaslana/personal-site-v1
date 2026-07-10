const { getProfile, getTemplates, getDrafts } = require('../../utils/storage');
const { createDraftFromChosenFile } = require('../../utils/template-service');
const { chooseSingleImageFromAlbum } = require('../../utils/media');
const { decorateTemplate } = require('../../utils/view-models');

Page({
  data: {
    profileReady: false,
    templateCount: 0,
    draftCount: 0,
    favoriteStyle: '',
    recentTemplates: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const profile = getProfile();
    const templates = getTemplates();
    const drafts = getDrafts();

    this.setData({
      profileReady: !!profile,
      templateCount: templates.length,
      draftCount: drafts.length,
      favoriteStyle: profile && profile.preferredStyles && profile.preferredStyles.length ? profile.preferredStyles[0] : '还没建档',
      recentTemplates: templates.slice(0, 3).map(decorateTemplate)
    });
  },

  goOnboarding() {
    wx.navigateTo({ url: '/pages/onboarding/index' });
  },

  goImport() {
    wx.navigateTo({ url: '/pages/import/index' });
  },

  goRecommend() {
    wx.switchTab({ url: '/pages/recommend/index' });
  },

  async chooseFromAlbum() {
    const profile = getProfile();

    try {
      const result = await chooseSingleImageFromAlbum();
      const file = result.tempFiles[0];
      const draft = await createDraftFromChosenFile(file, profile);
      wx.navigateTo({ url: `/pages/template-edit/index?id=${draft.id}` });
    } catch (error) {
      if (String(error.errMsg || '').includes('cancel')) {
        return;
      }
      wx.showToast({ title: '导入失败', icon: 'none' });
    }
  }
});
