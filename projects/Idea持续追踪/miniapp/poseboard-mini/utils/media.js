function chooseSingleImageFromAlbum() {
  return new Promise((resolve, reject) => {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      success: resolve,
      fail: reject
    });
  });
}

module.exports = {
  chooseSingleImageFromAlbum
};
