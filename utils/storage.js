const ORDERS_KEY = 'orders'
const FAVORITES_KEY = 'favorites'
const USER_KEY = 'user'

function getOrders() {
  return (wx.getStorageSync(ORDERS_KEY) || []).map(order => ({
    ...order,
    // Earlier versions only stored requests locally; no service received them.
    status: order.status === '进行中' ? '待发送' : order.status
  }))
}

function addOrder(order) {
  const orders = getOrders()
  order.id = 'ORD' + Date.now()
  order.createTime = formatTime(new Date())
  order.status = '待发送'
  orders.unshift(order)
  wx.setStorageSync(ORDERS_KEY, orders)
  return order
}

function formatTime(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const mi = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${h}:${mi}`
}

function getFavorites() {
  return wx.getStorageSync(FAVORITES_KEY) || []
}

function isFavorite(type, targetId) {
  return getFavorites().some(f => f.type === type && f.targetId === targetId)
}

function toggleFavorite(item) {
  let favorites = getFavorites()
  const exists = favorites.some(f => f.type === item.type && f.targetId === item.targetId)
  if (exists) {
    favorites = favorites.filter(f => !(f.type === item.type && f.targetId === item.targetId))
    wx.setStorageSync(FAVORITES_KEY, favorites)
    return false
  } else {
    favorites.unshift({ ...item, createTime: Date.now() })
    wx.setStorageSync(FAVORITES_KEY, favorites)
    return true
  }
}

function getUser() {
  return wx.getStorageSync(USER_KEY) || null
}

function setUser(phone) {
  wx.setStorageSync(USER_KEY, { phone, loginTime: Date.now() })
}

function removeUser() {
  wx.removeStorageSync(USER_KEY)
}

module.exports = {
  getOrders,
  addOrder,
  getFavorites,
  isFavorite,
  toggleFavorite,
  getUser,
  setUser,
  removeUser
}
