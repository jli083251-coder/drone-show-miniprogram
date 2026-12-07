const storage = require('../../utils/storage.js')
const casesData = require('../../mock/cases.js')
const { resolveCaseMedia } = require('../../utils/case-media.js')

Page({
  data: {
    currentTab: 'case',
    caseFavs: [],
    galleryFavs: [],
    previewVisible: false,
    previewImage: '',
    previewTitle: ''
  },
  onShow() {
    this.loadFavorites()
  },
  loadFavorites() {
    const allFavs = storage.getFavorites()
    const caseFavItems = allFavs.filter(f => f.type === 'case')
    const galleryFavItems = allFavs.filter(f => f.type === 'gallery')

    const caseFavs = caseFavItems.map(f => {
      const caseData = casesData.data.find(c => c.id === f.targetId)
      return caseData || {
        id: f.targetId,
        title: f.title,
        city: '已删除',
        date: '-',
        drones: 0,
        cover: f.image || '/images/demo-sky.jpg'
      }
    })

    const galleryFavs = galleryFavItems.map(f => {
      const galleryItem = casesData.gallery.find(g => g.id === f.targetId)
      return galleryItem ? { ...f, ...galleryItem } : f
    })

    this.setData({ caseFavs, galleryFavs })
    const request = this.mediaRequest = (this.mediaRequest || 0) + 1
    resolveCaseMedia(caseFavs).then(items => {
      if (request === this.mediaRequest) this.setData({ caseFavs: items })
    }).catch(error => console.warn('收藏案例封面加载失败', error))
  },
  switchTab(e) {
    this.setData({ currentTab: e.currentTarget.dataset.tab })
  },
  goCaseDetail(e) {
    const caseItem = e.detail.case
    wx.navigateTo({
      url: '/pages/case-detail/case-detail?id=' + caseItem.id
    })
  },
  previewFav(e) {
    const { image, title } = e.currentTarget.dataset
    this.setData({
      previewVisible: true,
      previewImage: image,
      previewTitle: title
    })
  },
  closePreview() {
    this.setData({ previewVisible: false })
  }
})
