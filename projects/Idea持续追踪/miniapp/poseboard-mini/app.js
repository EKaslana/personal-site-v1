App({
  globalData: {
    brandName: 'PoseBoard Mini'
  },
  onLaunch() {
    try {
      const profile = wx.getStorageSync('poseboard.profile');
      if (!profile) {
        wx.setStorageSync('poseboard.firstLaunchAt', Date.now());
      }
    } catch (error) {
      console.warn('launch storage check failed', error);
    }
  }
});
