const productIntros = require('../../mock/product-intros.js')

Page({
  data: { product: null, showPurchaseDialog: false },
  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const product = productIntros.data.find(item => item.id === options.id)
    if (!product) {
      wx.showToast({ title: '产品暂不可用', icon: 'none' })
      return
    }
    this.setData({ product })
    wx.setNavigationBarTitle({ title: product.title + '介绍' })
  },
  onShareAppMessage() {
    const product = this.data.product
    return {
      title: product ? '星幕演示 · ' + (product.productName || product.title) : '星幕演示 · 一机多用',
      path: product ? '/pages/product-detail/product-detail?id=' + encodeURIComponent(product.id) : '/pages/home/home',
      imageUrl: product ? (product.heroImage || product.image) : '/images/demo-stage.jpg'
    }
  },
  onShareTimeline() {
    const { title, imageUrl } = this.onShareAppMessage()
    const product = this.data.product
    return { title, imageUrl, query: 'id=' + encodeURIComponent(product ? product.id : '') }
  },
  goCustomize() {
    wx.switchTab({ url: '/pages/booking/booking' })
  },
  onHide() {
    this.closePurchaseConfirmation()
  },
  showPurchaseConfirmation() {
    this.setData({ showPurchaseDialog: true })
  },
  closePurchaseConfirmation() {
    this.setData({ showPurchaseDialog: false })
  },
  preventDialogScroll() {
  }
})
