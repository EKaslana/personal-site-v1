const {
  STYLE_TAGS,
  SCENE_TAGS,
  OUTFIT_TAGS,
  POSE_TAGS,
  REASON_TAGS
} = require('../shared/taxonomy.cjs');
const {
  getDrafts,
  saveDrafts,
  getTemplates,
  saveTemplates
} = require('./storage');

function inferTags(fileName, profile) {
  const name = String(fileName || '').toLowerCase();
  const rules = {
    styles: STYLE_TAGS.filter((item) => name.includes(item.replace('感', '').toLowerCase()) || name.includes(item.slice(0, 1).toLowerCase())),
    scenes: SCENE_TAGS.filter((item) => name.includes(item.replace('店', '').replace('照', '').toLowerCase()) || name.includes(item.slice(0, 1).toLowerCase())),
    outfits: OUTFIT_TAGS.filter((item) => name.includes(item.replace('系', '').replace('装', '').toLowerCase()) || name.includes(item.slice(0, 1).toLowerCase())),
    poses: POSE_TAGS.filter((item) => name.includes(item.replace('姿', '').replace('动', '').toLowerCase()) || name.includes(item.slice(0, 1).toLowerCase())),
    reasons: REASON_TAGS.filter((item) => name.includes(item.replace('有', '').toLowerCase()) || name.includes(item.slice(0, 1).toLowerCase()))
  };

  if (!rules.styles.length && profile && profile.preferredStyles && profile.preferredStyles.length) {
    rules.styles = profile.preferredStyles.slice(0, 1);
  }

  return rules;
}

function saveFile(tempPath) {
  return new Promise((resolve, reject) => {
    wx.saveFile({
      tempFilePath: tempPath,
      success(res) {
        resolve(res.savedFilePath);
      },
      fail(error) {
        reject(error);
      }
    });
  });
}

async function createDraftFromChosenFile(file, profile) {
  const localPath = await saveFile(file.tempFilePath || file.path);
  const tags = inferTags(file.name || '', profile);
  const draft = {
    id: `draft-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    sourceType: 'album',
    originalName: file.name || '导入图片',
    imagePath: localPath,
    title: (file.name || '新的参考模板').replace(/\.(jpg|jpeg|png|heic)$/i, ''),
    styleTags: tags.styles,
    sceneTags: tags.scenes,
    outfitTags: tags.outfits,
    poseTags: tags.poses,
    favoriteReasonTags: tags.reasons,
    moodTags: [],
    createdAt: Date.now()
  };

  const drafts = getDrafts();
  drafts.unshift(draft);
  saveDrafts(drafts);
  return draft;
}

function getDraftById(id) {
  return getDrafts().find((item) => item.id === id) || null;
}

function updateDraft(updatedDraft) {
  const drafts = getDrafts().map((item) => item.id === updatedDraft.id ? updatedDraft : item);
  saveDrafts(drafts);
}

function removeDraft(id) {
  const drafts = getDrafts().filter((item) => item.id !== id);
  saveDrafts(drafts);
}

function buildShotTips(draft) {
  const poseHint = (draft.poseTags || []).includes('侧身')
    ? '身体微微侧过去，另一侧肩膀向后收一点。'
    : (draft.poseTags || []).includes('走动')
      ? '让动作保持在半步状态，不要真的走远。'
      : '重心压在一条腿上，另一条腿轻轻放松。';

  const framingHint = (draft.sceneTags || []).includes('咖啡店')
    ? '人物不要站在正中，把桌面和窗边环境一起带进来。'
    : (draft.sceneTags || []).includes('室内镜前')
      ? '镜子边缘尽量完整，给头顶和脚底都留一点呼吸感。'
      : '机位比胸口略低一点，会更显腿长。';

  const gazeHint = (draft.favoriteReasonTags || []).includes('自然')
    ? '不要盯镜头，看看道具或镜头旁边一点的位置。'
    : '眼神可以沿着脸的朝向看出去，不要把眼球抬太高。';

  return {
    pose: poseHint,
    framing: framingHint,
    gaze: gazeHint
  };
}

function commitDraftAsTemplate(draft) {
  const template = {
    ...draft,
    id: `tpl-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    sourceType: draft.sourceType || 'album',
    thumbnailPath: draft.imagePath,
    shotTips: buildShotTips(draft),
    isFavorite: false,
    lastUsedAt: null
  };

  const templates = getTemplates();
  templates.unshift(template);
  saveTemplates(templates);
  removeDraft(draft.id);
  return template;
}

function toggleTemplateFavorite(id) {
  const templates = getTemplates().map((item) => {
    if (item.id !== id) {
      return item;
    }
    return {
      ...item,
      isFavorite: !item.isFavorite
    };
  });
  saveTemplates(templates);
  return templates;
}

function markTemplateUsed(id) {
  const templates = getTemplates().map((item) => item.id === id ? {
    ...item,
    lastUsedAt: Date.now()
  } : item);
  saveTemplates(templates);
}

module.exports = {
  createDraftFromChosenFile,
  getDraftById,
  updateDraft,
  commitDraftAsTemplate,
  toggleTemplateFavorite,
  markTemplateUsed
};
