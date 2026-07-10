const { getTemplates, getCuratedTemplates } = require('../../utils/storage');
const { markTemplateUsed } = require('../../utils/template-service');
const { decorateTemplate } = require('../../utils/view-models');

function findTemplate(id) {
  return getTemplates().concat(getCuratedTemplates()).find((item) => item.id === id) || null;
}

Page({
  data: {
    template: null,
    overlayOpacity: 55,
    guidanceScore: 82,
    hints: []
  },

  onLoad(query) {
    const template = findTemplate(query.id);
    if (!template) {
      wx.showToast({ title: '模板不存在', icon: 'none' });
      return;
    }

    if (template.sourceType !== 'curated') {
      markTemplateUsed(template.id);
    }

    this.setData({
      template: decorateTemplate(template),
      hints: [
        template.shotTips.pose,
        template.shotTips.framing,
        template.shotTips.gaze
      ]
    });
  },

  onOpacityChange(event) {
    this.setData({ overlayOpacity: Number(event.detail.value) });
  },

  randomizeScore() {
    const base = 74 + Math.floor(Math.random() * 21);
    this.setData({ guidanceScore: base });
  },

  previewImage() {
    if (!this.data.template || !this.data.template.imagePath) {
      return;
    }

    wx.previewImage({
      urls: [this.data.template.imagePath],
      current: this.data.template.imagePath
    });
  }
});
