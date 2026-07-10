const { STYLE_TAGS, SCENE_TAGS, POSE_TAGS } = require('../../shared/taxonomy.cjs');
const { getProfile, saveProfile } = require('../../utils/storage');
const { buildChipOptions } = require('../../utils/view-models');

function toggleItem(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : list.concat(value);
}

Page({
  data: {
    styleOptions: [],
    sceneOptions: [],
    poseOptions: [],
    preferredStyles: ['韩系'],
    frequentScenes: ['咖啡店'],
    posePreferences: ['侧身'],
    outfitKeywordsText: '衬衫, 浅色系'
  },

  onLoad() {
    const profile = getProfile();
    if (profile) {
      this.setData({
        preferredStyles: profile.preferredStyles || ['韩系'],
        frequentScenes: profile.frequentScenes || ['咖啡店'],
        posePreferences: profile.posePreferences || ['侧身'],
        outfitKeywordsText: (profile.outfitKeywords || []).join(', ')
      });
    }
    this.refreshOptions();
  },

  toggleStyle(event) {
    const value = event.currentTarget.dataset.value;
    this.setData({ preferredStyles: toggleItem(this.data.preferredStyles, value) });
    this.refreshOptions();
  },

  toggleScene(event) {
    const value = event.currentTarget.dataset.value;
    this.setData({ frequentScenes: toggleItem(this.data.frequentScenes, value) });
    this.refreshOptions();
  },

  togglePose(event) {
    const value = event.currentTarget.dataset.value;
    this.setData({ posePreferences: toggleItem(this.data.posePreferences, value) });
    this.refreshOptions();
  },

  onKeywordsInput(event) {
    this.setData({ outfitKeywordsText: event.detail.value });
  },

  save() {
    const profile = {
      preferredStyles: this.data.preferredStyles,
      frequentScenes: this.data.frequentScenes,
      outfitKeywords: this.data.outfitKeywordsText
        .split(/[,\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
      posePreferences: this.data.posePreferences,
      updatedAt: Date.now()
    };

    saveProfile(profile);
    wx.showToast({ title: '已保存画像', icon: 'success' });
    setTimeout(() => {
      wx.navigateBack({ delta: 1 });
    }, 250);
  },

  refreshOptions() {
    this.setData({
      styleOptions: buildChipOptions(STYLE_TAGS, this.data.preferredStyles),
      sceneOptions: buildChipOptions(SCENE_TAGS, this.data.frequentScenes),
      poseOptions: buildChipOptions(POSE_TAGS, this.data.posePreferences)
    });
  }
});
