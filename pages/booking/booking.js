const storage = require('../../utils/storage.js')
const stats = require('../../mock/stats.js').data
const app = getApp()

const serviceCities = [
  { id: 1, name: '北京', longitude: 116.404, latitude: 39.915 },
  { id: 2, name: '哈尔滨', longitude: 126.642, latitude: 45.757 },
  { id: 3, name: '西安', longitude: 108.94, latitude: 34.342 },
  { id: 4, name: '上海', longitude: 121.473, latitude: 31.23 },
  { id: 5, name: '杭州', longitude: 120.155, latitude: 30.274 },
  { id: 6, name: '武汉', longitude: 114.305, latitude: 30.593 },
  { id: 7, name: '成都', longitude: 104.066, latitude: 30.572 },
  { id: 8, name: '重庆', longitude: 106.551, latitude: 29.563 },
  { id: 9, name: '广州', longitude: 113.264, latitude: 23.129 },
  { id: 10, name: '深圳', longitude: 114.058, latitude: 22.543 }
]

const mapIcon = '/images/map-pin.png'
const serviceMarkers = serviceCities.map(city => ({
  id: city.id,
  longitude: city.longitude,
  latitude: city.latitude,
  title: city.name + '服务覆盖',
  iconPath: mapIcon,
  width: 34,
  height: 42,
  anchor: { x: 0.5, y: 1 }
}))

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

Page({
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    headerHeight: 64,
    rightSpace: 96,
    longitude: 108.5,
    latitude: 35.2,
    mapScale: 4,
    cityCount: stats.cities,
    markers: serviceMarkers,
    isMapFullscreen: false,
    isSaving: false,
    minDate: '',
    droneOptions: ['待商议', '200 架', '300 架', '500 架', '800 架', '1000 架', '1200 架', '1500 架', '2000 架', '3000 架', '5000 架'],
    form: {
      scale: '',
      region: [],
      address: '',
      date: '',
      time: '',
      droneIdx: 0,
      phone: '',
      remark: ''
    }
  },
  onLoad() {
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

    this.setData({
      statusBarHeight,
      navBarHeight,
      headerHeight: statusBarHeight + navBarHeight,
      rightSpace,
      minDate: formatDate(new Date())
    })
  },
  onShow() {
    this.setData({ isSaving: false, minDate: formatDate(new Date()) })
    const user = storage.getUser()
    if (!this.data.form.phone && user && user.phone) this.setData({ 'form.phone': user.phone })
    const preDrones = app.globalData.preselectedDrones
    const preScale = app.globalData.preselectedScale
    if (preDrones !== null && preDrones !== undefined) {
      const selected = preDrones > 0 ? preDrones + ' 架' : '待商议'
      const options = this.data.droneOptions.slice()
      if (!options.includes(selected)) options.push(selected)
      this.setData({
        droneOptions: options,
        'form.scale': preScale || '',
        'form.droneIdx': options.indexOf(selected)
      })
    } else if (preScale) {
      const presets = { small: '500 架', medium: '1500 架', large: '3000 架' }
      this.setData({ 'form.scale': preScale, 'form.droneIdx': Math.max(0, this.data.droneOptions.indexOf(presets[preScale])) })
    }
    app.globalData.preselectedDrones = null
    app.globalData.preselectedScale = ''
  },
  onRegionChange(e) {
    const region = e.detail.value
    const cityName = (region[1] || '').replace(/市$/, '')
    const city = serviceCities.find(item => item.name === cityName)
    const changes = { 'form.region': region }

    if (city) {
      const selectedMarker = {
        id: 100,
        longitude: city.longitude,
        latitude: city.latitude,
        title: region[1] + ' · 所选城市',
        iconPath: mapIcon,
        width: 42,
        height: 52,
        anchor: { x: 0.5, y: 1 }
      }
      changes.longitude = city.longitude
      changes.latitude = city.latitude
      changes.mapScale = 10
      changes.markers = serviceMarkers.filter(marker => marker.id !== city.id).concat(selectedMarker)
    } else {
      changes.longitude = 108.5
      changes.latitude = 35.2
      changes.mapScale = 4
      changes.markers = serviceMarkers
    }

    this.setData(changes)
  },
  onInput(e) {
    const field = e.currentTarget.dataset.field
    if (!['address', 'phone', 'remark'].includes(field)) return
    this.setData({ ['form.' + field]: e.detail.value })
  },
  onDateChange(e) {
    this.setData({ 'form.date': e.detail.value })
  },
  onTimeChange(e) {
    this.setData({ 'form.time': e.detail.value })
  },
  onDroneChange(e) {
    const droneIdx = Number(e.detail.value)
    const selected = this.data.droneOptions[droneIdx]
    const count = Number((selected.match(/\d+/) || [])[0])
    const scale = !count ? '' : count < 1000 ? 'small' : count <= 2000 ? 'medium' : 'large'
    this.setData({ 'form.droneIdx': droneIdx, 'form.scale': scale })
  },
  toggleMapFullscreen() {
    this.setData({ isMapFullscreen: !this.data.isMapFullscreen })
  },
  submitForm() {
    if (this.data.isSaving) return
    const f = this.data.form
    if (!f.region[0]) {
      wx.showToast({ title: '请选择省市区', icon: 'none' })
      return
    }
    if (!f.address.trim()) {
      wx.showToast({ title: '请填写详细地址', icon: 'none' })
      return
    }
    if (!f.date || !f.time) {
      wx.showToast({ title: '请选择表演日期与时间', icon: 'none' })
      return
    }
    const activityTime = new Date(`${f.date}T${f.time}:00`).getTime()
    if (!Number.isFinite(activityTime) || activityTime <= Date.now()) {
      wx.showToast({ title: '请选择未来的表演时间', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(f.phone.trim())) {
      wx.showToast({ title: '请填写有效手机号', icon: 'none' })
      return
    }

    const drones = this.data.droneOptions[f.droneIdx]
    const count = Number((drones.match(/\d+/) || [])[0])
    const scaleText = !count ? '待商议' : count <= 500 ? '500 架及以下' : count <= 1000 ? '501-1000 架' : count <= 2000 ? '1001-2000 架' : '2001 架以上'
    this.setData({ isSaving: true })
    try {
      const order = storage.addOrder({
        scale: f.scale, scaleText,
        region: f.region.join(' '), address: f.address.trim(),
        date: `${f.date} ${f.time}`, drones, phone: f.phone.trim(), remark: f.remark.trim() || '无'
      })
      wx.navigateTo({
        url: '/pages/booking-success/booking-success?id=' + order.id,
        fail: () => {
          this.setData({ isSaving: false })
          wx.showToast({ title: '已保存在意向记录，请稍后查看', icon: 'none' })
        }
      })
    } catch (error) {
      this.setData({ isSaving: false })
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  }
})
