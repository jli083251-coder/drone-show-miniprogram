const cases = require('../../mock/cases.js')
const { resolveCaseMedia } = require('../../utils/case-media.js')
const productIntros = require('../../mock/product-intros.js')
const stats = require('../../mock/stats.js')
const app = getApp()
const homeCases = cases.data.slice(0, 4)

Page({
  data: {
    cases: [],
    gallery: [],
    product: null,
    performance: {
      shows: '',
      flights: '',
      cities: ''
    },
    tab: 'cases'
  },
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.setData({
      cases: homeCases,
      gallery: cases.gallery,
      product: productIntros.data.find(item => item.id === 'light-show-drone'),
      performance: {
        shows: stats.data.shows + '+',
        flights: stats.data.flights + '+',
        cities: stats.data.cities + '+'
      }
    })
  },
  onShareAppMessage() {
    return {
      title: '星幕演示 · 无人机灯光表演与演出定制',
      path: '/pages/home/home',
      imageUrl: '/images/demo-stage.jpg'
    }
  },
  onShareTimeline() {
    const { title, imageUrl } = this.onShareAppMessage()
    return { title, imageUrl }
  },
  onShow() {
    // Recover native navigation if an earlier preview left it hidden.
    wx.showTabBar({
      animation: false,
      fail: error => console.warn('首页底部导航恢复失败', error)
    })
    resolveCaseMedia(homeCases).then(items => {
      this.setData({ cases: items })
    }).catch(error => console.warn('首页案例封面加载失败', error))
  },
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ tab })
  },
  onSearchTap() {
    app.globalData.focusCaseSearch = true
    wx.switchTab({ url: '/pages/cases/cases' })
  },
  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/case-detail/case-detail?id=' + id })
  },
  goMoreCases() {
    wx.switchTab({ url: '/pages/cases/cases' })
  },
  goGalleryItem(e) {
    wx.navigateTo({ url: '/pages/gallery/gallery' })
  },
  openProduct() {
    wx.navigateTo({ url: '/pages/product-detail/product-detail?id=light-show-drone' })
  },
  goSupport() {
    wx.navigateTo({ url: '/pages/support/support' })
  }
})
