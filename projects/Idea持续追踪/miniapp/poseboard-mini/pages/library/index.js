const { getTemplates } = require('../../utils/storage');
const { toggleTemplateFavorite } = require('../../utils/template-service');
const { STYLE_TAGS } = require('../../shared/taxonomy.cjs');
const { decorateTemplate } = require('../../utils/view-models');

Page({
  data: {
    styleOptions: ['全部'].concat(STYLE_TAGS),
    activeStyle: '全部',
    templates: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const templates = getTemplates();
    const activeStyle = this.data.activeStyle;
    this.setData({
      templates: activeStyle === '全部'
        ? templates.map(decorateTemplate)
        : templates.filter((item) => (item.styleTags || []).includes(activeStyle)).map(decorateTemplate)
    });
  },

  switchStyle(event) {
    const activeStyle = event.currentTarget.dataset.value;
    this.setData({ activeStyle }, () => this.refresh());
  },

  toggleFavorite(event) {
    const id = event.currentTarget.dataset.id;
    toggleTemplateFavorite(id);
    this.refresh();
  },

  openAssist(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/assist/index?id=${id}` });
  }
});
