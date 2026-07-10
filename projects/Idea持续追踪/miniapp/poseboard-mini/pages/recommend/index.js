const { getProfile, getTemplates, getCuratedTemplates } = require('../../utils/storage');
const { SCENE_TAGS, STYLE_TAGS } = require('../../shared/taxonomy.cjs');
const { rankTemplates } = require('../../shared/recommendation.cjs');
const { decorateTemplate } = require('../../utils/view-models');

Page({
  data: {
    sceneOptions: SCENE_TAGS,
    styleOptions: STYLE_TAGS,
    selectedSceneIndex: 0,
    selectedStyleIndex: 0,
    outfitText: '浅色衬衫',
    results: []
  },

  onShow() {
    const profile = getProfile();
    if (profile) {
      const styleIndex = Math.max(0, STYLE_TAGS.findIndex((item) => item === profile.preferredStyles[0]));
      const sceneIndex = Math.max(0, SCENE_TAGS.findIndex((item) => item === profile.frequentScenes[0]));
      this.setData({
        selectedStyleIndex: styleIndex,
        selectedSceneIndex: sceneIndex,
        outfitText: (profile.outfitKeywords || []).join('、') || '浅色衬衫'
      });
    }
  },

  onSceneChange(event) {
    this.setData({ selectedSceneIndex: Number(event.detail.value) });
  },

  onStyleChange(event) {
    this.setData({ selectedStyleIndex: Number(event.detail.value) });
  },

  onOutfitInput(event) {
    this.setData({ outfitText: event.detail.value });
  },

  buildRecommendations() {
    const profile = getProfile();
    const results = rankTemplates(
      getTemplates(),
      getCuratedTemplates(),
      profile,
      {
        scene: this.data.sceneOptions[this.data.selectedSceneIndex],
        targetStyle: this.data.styleOptions[this.data.selectedStyleIndex],
        outfitText: this.data.outfitText
      }
    );

    this.setData({
      results: results.map((item, index) => ({
        ...item,
        resultId: `${item.template.id}-${index}`,
        template: decorateTemplate(item.template)
      }))
    });
  },

  openAssist(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/assist/index?id=${id}` });
  }
});
