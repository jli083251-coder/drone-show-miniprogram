Component({
  properties: {
    showActions: {
      type: Boolean,
      value: false
    },
    showBack: {
      type: Boolean,
      value: false
    }
  },
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    headerHeight: 64,
    rightSpace: 96
  },
  lifetimes: {
    attached() {
      const systemInfo = wx.getSystemInfoSync()
      const statusBarHeight = systemInfo.statusBarHeight || 20
      const menuRect = typeof wx.getMenuButtonBoundingClientRect === 'function'
        ? wx.getMenuButtonBoundingClientRect()
        : null
      const navBarHeight = menuRect
        ? menuRect.height + (menuRect.top - statusBarHeight) * 2
        : 44
      const rightSpace = menuRect && systemInfo.windowWidth
        ? systemInfo.windowWidth - menuRect.left + 8
        : 96
      const headerHeight = statusBarHeight + navBarHeight

      this.setData({ statusBarHeight, navBarHeight, headerHeight, rightSpace })
      this.triggerEvent('measure', { headerHeight })
    }
  },
  methods: {
    onSearchTap() {
      this.triggerEvent('search')
    },
    onBack() {
      const pages = getCurrentPages()
      if (pages.length > 1) {
        wx.navigateBack()
      } else {
        wx.switchTab({ url: '/pages/home/home' })
      }
    }
  }
})
