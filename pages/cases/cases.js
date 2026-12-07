const casesData = require('../../mock/cases.js')
const { resolveCaseMedia } = require('../../utils/case-media.js')

const caseTaxonomy = [
  {
    name: '主题活动',
    scenes: ['大型活动']
  },
  {
    name: '品牌宣传',
    scenes: ['商圈活动', '产品宣传']
  },
  {
    name: '文旅推介',
    scenes: ['城市景观', '酒店文旅', '景区活动']
  },
  {
    name: '节日庆贺',
    scenes: ['传统节日', '节庆活动']
  },
  {
    name: '个人定制',
    scenes: ['求婚表白', '生日祝福']
  }
]

function getTaxonomyColumns(indexes) {
  const selectedCategory = indexes[0] > 0 ? caseTaxonomy[indexes[0] - 1] : null
  const scenes = selectedCategory ? selectedCategory.scenes : []
  return [
    ['全部分类'].concat(caseTaxonomy.map(item => item.name)),
    ['全部场景'].concat(scenes)
  ]
}

function getTaxonomyLabel(indexes) {
  if (indexes[0] === 0) return '全部主题'
  const category = caseTaxonomy[indexes[0] - 1]
  if (!category) return '全部主题'
  if (indexes[1] === 0) return category.name
  const scene = category.scenes[indexes[1] - 1]
  return scene ? category.name + ' / ' + scene : category.name
}

Page({
  data: {
    allCases: [],
    filteredCases: [],
    searchText: '',
    searchFocus: false,
    stickyTop: 96,
    taxonomyColumns: getTaxonomyColumns([0, 0]),
    taxonomyIndex: [0, 0],
    taxonomyPickerIndex: [0, 0],
    taxonomyLabel: '全部主题',
    scaleOptions: ['全部规模', '500 架及以下', '501-1000 架', '1001-2000 架', '2001 架以上'],
    scaleIdx: 0
  },
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.setData({ allCases: casesData.data, filteredCases: casesData.data })
  },
  onShareAppMessage() {
    const firstCase = casesData.data[0] || {}
    return {
      title: '星幕演示 · 无人机表演案例',
      path: '/pages/cases/cases',
      imageUrl: firstCase.publicCoverUrl || firstCase.cover || '/images/demo-stage.jpg'
    }
  },
  onShareTimeline() {
    const { title, imageUrl } = this.onShareAppMessage()
    return { title, imageUrl }
  },
  onShow() {
    resolveCaseMedia(casesData.data).then(items => {
      this.setData({ allCases: items }, this.applyFilter)
    }).catch(error => console.warn('案例封面加载失败', error))
    const app = getApp()
    if (app.globalData.focusCaseSearch) {
      app.globalData.focusCaseSearch = false
      this.setData({ searchFocus: true })
    }
  },
  onHide() {
    this.setData({ searchFocus: false })
  },
  onHeaderMeasure(e) {
    this.setData({ stickyTop: e.detail.headerHeight })
  },
  onTaxonomyColumnChange(e) {
    const indexes = this.data.taxonomyPickerIndex.slice()
    indexes[e.detail.column] = Number(e.detail.value)
    if (e.detail.column === 0) indexes[1] = 0
    this.setData({
      taxonomyPickerIndex: indexes,
      taxonomyColumns: getTaxonomyColumns(indexes)
    })
  },
  onTaxonomyChange(e) {
    const indexes = e.detail.value.map(Number)
    this.setData({
      taxonomyIndex: indexes,
      taxonomyPickerIndex: indexes,
      taxonomyColumns: getTaxonomyColumns(indexes),
      taxonomyLabel: getTaxonomyLabel(indexes)
    }, this.applyFilter)
  },
  onTaxonomyCancel() {
    const indexes = this.data.taxonomyIndex
    this.setData({
      taxonomyPickerIndex: indexes,
      taxonomyColumns: getTaxonomyColumns(indexes)
    })
  },
  onSearchInput(e) {
    this.setData({ searchText: e.detail.value }, this.applyFilter)
  },
  clearSearch() {
    this.setData({ searchText: '' }, this.applyFilter)
  },
  onScaleChange(e) {
    this.setData({ scaleIdx: Number(e.detail.value) }, this.applyFilter)
  },
  applyFilter() {
    let result = this.data.allCases
    const indexes = this.data.taxonomyIndex
    const category = indexes[0] > 0 ? caseTaxonomy[indexes[0] - 1] : null
    const scene = category && indexes[1] > 0 ? category.scenes[indexes[1] - 1] : null
    const scale = this.data.scaleOptions[this.data.scaleIdx]
    const query = this.data.searchText.trim().toLowerCase()
    if (category) {
      result = result.filter(c => c.themes && c.themes.includes(category.name))
    }
    if (scene) {
      result = result.filter(c => c.themes && c.themes.includes(scene))
    }
    if (scale === '500 架及以下') {
      result = result.filter(c => c.drones > 0 && c.drones <= 500)
    } else if (scale === '501-1000 架') {
      result = result.filter(c => c.drones >= 501 && c.drones <= 1000)
    } else if (scale === '1001-2000 架') {
      result = result.filter(c => c.drones >= 1001 && c.drones <= 2000)
    } else if (scale === '2001 架以上') {
      result = result.filter(c => c.drones > 2000)
    }
    if (query) {
      result = result.filter(c => {
        const searchableText = [c.title, c.city, c.date, c.desc].concat(c.themes || []).join(' ').toLowerCase()
        return searchableText.includes(query)
      })
    }
    this.setData({ filteredCases: result })
  },
  goDetail(e) {
    const caseItem = e.detail.case
    wx.navigateTo({
      url: '/pages/case-detail/case-detail?id=' + caseItem.id
    })
  },
  onPullDownRefresh() {
    const taxonomyIndex = [0, 0]
    this.setData({
      filteredCases: this.data.allCases,
      searchText: '',
      taxonomyIndex,
      taxonomyPickerIndex: taxonomyIndex,
      taxonomyColumns: getTaxonomyColumns(taxonomyIndex),
      taxonomyLabel: '全部主题',
      scaleIdx: 0
    })
    wx.stopPullDownRefresh()
  }
})
