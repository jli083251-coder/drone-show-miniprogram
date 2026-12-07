const casesData = require('../../mock/cases.js')
const storage = require('../../utils/storage.js')

Page({
  data: {
    gallery: [],
    previewVisible: false,
    previewImage: '',
    previewTitle: ''
  },
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.setData({ gallery: casesData.gallery })
  },
  onShareAppMessage() {
    const firstImage = casesData.gallery[0] || {}
    return {
      title: '星幕演示 · 无人机表演精彩图库',
      path: '/pages/gallery/gallery',
      imageUrl: firstImage.image || '/images/demo-stage.jpg'
    }
  },
  onShareTimeline() {
    const { title, imageUrl } = this.onShareAppMessage()
    return { title, imageUrl }
  },
  previewImage(e) {
    const { image, title } = e.currentTarget.dataset
    this.setData({
      previewVisible: true,
      previewImage: image,
      previewTitle: title
    })
  },
  closePreview() {
    this.setData({ previewVisible: false })
  },
  onLongPress(e) {
    const id = Number(e.currentTarget.dataset.id)
    const item = casesData.gallery.find(g => g.id === id)
    if (!item) return
    const isFav = storage.toggleFavorite({
      type: 'gallery',
      targetId: id,
      title: item.title,
      desc: item.category || '精彩图库',
      image: item.image
    })
    wx.showToast({
      title: isFav ? '已收藏' : '已取消',
      icon: 'success'
    })
  }
})
