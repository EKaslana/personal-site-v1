const {
  STYLE_TAGS,
  SCENE_TAGS,
  OUTFIT_TAGS,
  POSE_TAGS,
  REASON_TAGS
} = require('../../shared/taxonomy.cjs');
const {
  getDraftById,
  updateDraft,
  commitDraftAsTemplate
} = require('../../utils/template-service');
const { buildChipOptions } = require('../../utils/view-models');

function toggleItem(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : list.concat(value);
}

Page({
  data: {
    draft: null,
    styleOptions: [],
    sceneOptions: [],
    outfitOptions: [],
    poseOptions: [],
    reasonOptions: []
  },

  onLoad(query) {
    const draft = getDraftById(query.id);
    if (!draft) {
      wx.showToast({ title: '草稿不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 250);
      return;
    }
    this.setData({ draft });
    this.refreshOptions();
  },

  setDraft(patch) {
    const nextDraft = { ...this.data.draft, ...patch };
    this.setData({ draft: nextDraft });
    updateDraft(nextDraft);
    this.refreshOptions();
  },

  onTitleInput(event) {
    this.setDraft({ title: event.detail.value });
  },

  toggleField(event) {
    const field = event.currentTarget.dataset.field;
    const value = event.currentTarget.dataset.value;
    this.setDraft({
      [field]: toggleItem(this.data.draft[field] || [], value)
    });
  },

  saveTemplate() {
    const template = commitDraftAsTemplate(this.data.draft);
    wx.showToast({ title: '模板已保存', icon: 'success' });
    setTimeout(() => {
      wx.redirectTo({ url: `/pages/assist/index?id=${template.id}&from=template-save` });
    }, 300);
  },

  refreshOptions() {
    const draft = this.data.draft;
    if (!draft) {
      return;
    }

    this.setData({
      styleOptions: buildChipOptions(STYLE_TAGS, draft.styleTags),
      sceneOptions: buildChipOptions(SCENE_TAGS, draft.sceneTags),
      outfitOptions: buildChipOptions(OUTFIT_TAGS, draft.outfitTags),
      poseOptions: buildChipOptions(POSE_TAGS, draft.poseTags),
      reasonOptions: buildChipOptions(REASON_TAGS, draft.favoriteReasonTags)
    });
  }
});
