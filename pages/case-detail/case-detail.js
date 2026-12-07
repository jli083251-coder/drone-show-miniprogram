const casesData = require('../../mock/cases.js')
const { getCaseShowImages } = require('../../mock/case-show-images.js')
const storage = require('../../utils/storage.js')
const { resolveCaseMedia } = require('../../utils/case-media.js')

Page({
  data: {
    caseData: {},
    isFavorite: false,
    videoLoading: false,
    videoError: false
  },
  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const id = Number(options.id)
    const caseData = casesData.data.find(c => c.id === id) || {}
    const images = getCaseShowImages(caseData.id)
    const showImages = images.length ? images : (caseData.cover ? [caseData.cover] : [])
    this.setData({ caseData: { ...caseData, showImages } })
    this.updateFavStatus()
  },
  onShareAppMessage() {
    const item = this.data.caseData
    return {
      title: item.title ? '星幕演示 · ' + item.title : '星幕演示 · 无人机表演案例',
      path: item.id ? '/pages/case-detail/case-detail?id=' + encodeURIComponent(item.id) : '/pages/cases/cases',
      imageUrl: item.publicCoverUrl || item.cover || '/images/demo-stage.jpg'
    }
  },
  onShareTimeline() {
    const { title, imageUrl } = this.onShareAppMessage()
    return { title, imageUrl, query: 'id=' + encodeURIComponent(this.data.caseData.id || '') }
  },
  onShow() {
    if (this.data.caseData.publicVideoUrl || this.data.caseData.videoUrl) this.loadVideo()
  },
  onUnload() {
    this.mediaRequest = (this.mediaRequest || 0) + 1
  },
  loadVideo() {
    const request = this.mediaRequest = (this.mediaRequest || 0) + 1
    this.setData({ videoLoading: true, videoError: false })
    resolveCaseMedia([this.data.caseData], true).then(items => {
      if (request !== this.mediaRequest) return
      this.setData({
        caseData: items[0],
        videoLoading: false,
        videoError: !items[0].videoUrl
      })
    }).catch(error => {
      if (request !== this.mediaRequest) return
      console.warn('案例视频加载失败', error)
      this.setData({ videoLoading: false, videoError: true })
    })
  },
  onVideoError(e) {
    console.warn('案例视频播放失败', e.detail)
    this.setData({ videoError: true })
  },
  previewShowImage(e) {
    const src = e.currentTarget.dataset.src
    if (!src) return
    const urls = this.data.caseData.showImages || [src]
    wx.previewImage({ current: src, urls })
  },
  updateFavStatus() {
    if (!this.data.caseData.id) return
    const isFavorite = storage.isFavorite('case', this.data.caseData.id)
    this.setData({ isFavorite })
  },
  toggleFavorite() {
    const item = this.data.caseData
    const desc = [item.city, item.date, item.drones ? item.drones + ' 架' : '']
      .filter(Boolean).concat(item.themes || []).join(' · ')
    const isFav = storage.toggleFavorite({
      type: 'case',
      targetId: item.id,
      title: item.title,
      desc,
      image: item.publicCoverUrl || item.cover
    })
    this.setData({ isFavorite: isFav })
    wx.showToast({
      title: isFav ? '已收藏' : '已取消',
      icon: 'success'
    })
  },
  goBooking() {
    const app = getApp()
    app.globalData.preselectedScale = this.data.caseData.scale || ''
    app.globalData.preselectedDrones = this.data.caseData.drones || 0
    wx.switchTab({ url: '/pages/booking/booking' })
  }
})
