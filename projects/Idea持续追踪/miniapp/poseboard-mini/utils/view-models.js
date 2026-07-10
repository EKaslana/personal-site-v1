function buildChipOptions(options, selectedValues) {
  return (options || []).map((label) => ({
    label,
    active: (selectedValues || []).includes(label)
  }));
}

function summarizeTags(list) {
  return (list || []).length ? list.join(' · ') : '';
}

function decorateTemplate(template) {
  return {
    ...template,
    styleText: summarizeTags(template.styleTags),
    sceneText: summarizeTags(template.sceneTags),
    outfitText: summarizeTags(template.outfitTags),
    poseText: summarizeTags(template.poseTags),
    reasonText: summarizeTags(template.favoriteReasonTags)
  };
}

module.exports = {
  buildChipOptions,
  summarizeTags,
  decorateTemplate
};
