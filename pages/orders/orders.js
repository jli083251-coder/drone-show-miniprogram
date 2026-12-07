const storage = require('../../utils/storage.js')
const { formatInquiry, copyText } = require('../../utils/inquiry.js')

Page({
  data: {
    allOrders: [],
    filteredOrders: [],
    currentTab: 0
  },
  onShow() {
    const allOrders = storage.getOrders()
    this.setData({
      allOrders,
      filteredOrders: this.data.currentTab === 0 ? allOrders.filter(o => o.status === '待发送') : allOrders
    })
  },
  switchTab(e) {
    const idx = Number(e.currentTarget.dataset.idx)
    let filtered = this.data.allOrders
    if (idx === 0) {
      filtered = this.data.allOrders.filter(o => o.status === '待发送')
    }
    this.setData({
      currentTab: idx,
      filteredOrders: filtered
    })
  },
  goBooking() {
    wx.switchTab({ url: '/pages/booking/booking' })
  },
  copyInquiry(e) {
    const order = this.data.allOrders.find(item => item.id === e.currentTarget.dataset.id)
    if (order) copyText(formatInquiry(order))
  },
  goInquiry(e) {
    wx.navigateTo({ url: '/pages/booking-success/booking-success?id=' + e.currentTarget.dataset.id })
  }
})
