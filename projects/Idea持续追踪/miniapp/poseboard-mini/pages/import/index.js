const { getDrafts, getProfile } = require('../../utils/storage');
const { createDraftFromChosenFile } = require('../../utils/template-service');
const { chooseSingleImageFromAlbum } = require('../../utils/media');
const { decorateTemplate } = require('../../utils/view-models');

Page({
  data: {
    drafts: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    this.setData({ drafts: getDrafts().map(decorateTemplate) });
  },

  openDraft(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/template-edit/index?id=${id}` });
  },

  async chooseImage() {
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
