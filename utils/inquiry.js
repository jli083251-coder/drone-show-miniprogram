function formatInquiry(order) {
  return [
    '星幕演示 · 演出定制需求',
    '接待请求：请演出顾问处理',
    `意向编号：${order.id || ''}`,
    `无人机数量：${order.drones || '待商议'}`,
    `地点：${[order.region, order.address].filter(Boolean).join(' ')}`,
    `日期与时间：${order.date || '待沟通'}`,
    `联系电话：${order.phone || '未填写'}`,
    `备注：${order.remark || '无'}`
  ].join('\n')
}

function copyText(text) {
  if (!text) return
  wx.setClipboardData({
    data: text,
    success: () => wx.showToast({ title: '已复制，请粘贴给微信客服', icon: 'none' }),
    fail: () => wx.showToast({ title: '复制失败，可长按清单复制', icon: 'none' })
  })
}

module.exports = { formatInquiry, copyText }
