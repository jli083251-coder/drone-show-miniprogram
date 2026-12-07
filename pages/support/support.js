Page({
  data: {
    faqList: [
      { id: 1, q: '一场表演需要多久时间准备？', a: '准备时间取决于无人机数量、图案设计、场地条件和活动安排。建议提前联系顾问提供活动日期，由团队确认方案与准备周期。', open: true },
      { id: 2, q: '是否可以定制专属图案？', a: '可以沟通专属图案、文字与主题编排。请提供创意概念或参考素材，顾问会与您确认可行方案。', open: false },
      { id: 3, q: '表演场地有什么要求？', a: '请提供活动地点及现场资料，团队会结合起降区域、周边环境和活动安排评估场地。具体要求以现场评估及确认方案为准。', open: false },
      { id: 4, q: '阴雨天是否能正常表演？', a: '天气会影响表演安排。团队会结合实际设备、现场天气和方案评估是否适合执行；如需调整日期或方案，请与顾问确认。', open: false },
      { id: 5, q: '价格如何计算？', a: '报价根据无人机数量、图案编排、场地、日期及服务内容确定。请联系顾问提供需求，获取对应方案与报价。', open: false }
    ]
  },
  toggleFaq(e) {
    const id = Number(e.currentTarget.dataset.id)
    const faqList = this.data.faqList.map(f => {
      if (f.id === id) f.open = !f.open
      return f
    })
    this.setData({ faqList })
  },
  goFeedback() {
    wx.navigateTo({ url: '/pages/feedback/feedback' })
  }
})
