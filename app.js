App({
  globalData: {
    preselectedScale: '',
    preselectedDrones: null,
    focusCaseSearch: false
  },
  onLaunch() {
    const orders = wx.getStorageSync('orders')
    if (!orders) wx.setStorageSync('orders', [])
    const favorites = wx.getStorageSync('favorites')
    if (!favorites) wx.setStorageSync('favorites', [])
  }
})
