const storage = require('../../utils/storage.js')

Page({
  data: {
    activeCount: 0,
    totalCount: 0,
    user: null,
    maskedPhone: '',
    showModal: false,
    phoneInput: ''
  },
  onShow() {
    const orders = storage.getOrders()
    const active = orders.filter(o => o.status === '待发送').length
    const user = storage.getUser()
    let maskedPhone = ''
    if (user && user.phone) {
      maskedPhone = user.phone.slice(0, 3) + '****' + user.phone.slice(7)
    }
    this.setData({
      activeCount: active,
      totalCount: orders.length,
      user,
      maskedPhone
    })
  },
  showLoginModal() {
    this.setData({ showModal: true, phoneInput: '' })
  },
  hideLoginModal() {
    this.setData({ showModal: false })
  },
  onPhoneInput(e) {
    this.setData({ phoneInput: e.detail.value })
  },
  doLogin() {
    const phone = this.data.phoneInput.trim()
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    try {
      storage.setUser(phone)
    } catch (error) {
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
      return
    }
    const maskedPhone = phone.slice(0, 3) + '****' + phone.slice(7)
    this.setData({
      showModal: false,
      phoneInput: '',
      user: { phone },
      maskedPhone
    })
    wx.showToast({ title: '联系信息已保存在本机', icon: 'none' })
  },
  doLogout() {
    wx.showModal({
      title: '提示',
      content: '清除本机保存的联系电话？已保存的意向记录不会被删除。',
      confirmColor: '#E8782C',
      success: (res) => {
        if (res.confirm) {
          storage.removeUser()
          this.setData({ user: null, maskedPhone: '' })
          wx.showToast({ title: '已清除联系电话', icon: 'none' })
        }
      }
    })
  },
  openPrivacy() {
    if (typeof wx.openPrivacyContract !== 'function') {
      wx.showToast({ title: '请更新微信后查看隐私指引', icon: 'none' })
      return
    }
    wx.openPrivacyContract({ fail: () => wx.showToast({ title: '隐私指引暂不可用，请联系客服', icon: 'none' }) })
  },
  goOrders() {
    wx.navigateTo({ url: '/pages/orders/orders' })
  },
  goFavorites() {
    wx.navigateTo({ url: '/pages/favorites/favorites' })
  },
  goSupport() {
    wx.navigateTo({ url: '/pages/support/support' })
  },
  goFeedback() {
    wx.navigateTo({ url: '/pages/feedback/feedback' })
  },
  goAbout() {
    wx.navigateTo({ url: '/pages/about/about' })
  }
})
