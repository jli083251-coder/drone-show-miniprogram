const storage = require('../../utils/storage.js')
const { formatInquiry, copyText } = require('../../utils/inquiry.js')

Page({
  data: {
    order: null,
    inquiryText: ''
  },
  onLoad(options) {
    const orders = storage.getOrders()
    const order = orders.find(o => o.id === options.id)
    this.setData({ order: order || null, inquiryText: order ? formatInquiry(order) : '' })
  },
  copyInquiry() {
    copyText(this.data.inquiryText)
  },
  goOrders() {
    const pages = getCurrentPages()
    const previousPage = pages[pages.length - 2]
    if (previousPage && previousPage.route === 'pages/orders/orders') {
      wx.navigateBack({ delta: 1 })
    } else {
      wx.redirectTo({ url: '/pages/orders/orders' })
    }
  },
  goHome() {
    wx.switchTab({ url: '/pages/home/home' })
  }
})
