const { copyText } = require('../../utils/inquiry.js')

Page({
  data: {
    categories: ['产品建议', '服务体验', '问题反馈'],
    selectedCategory: '产品建议',
    feedback: '',
    feedbackCount: 0,
    readyToSend: false,
    feedbackText: ''
  },
  selectCategory(e) {
    this.setData({ selectedCategory: e.currentTarget.dataset.category, readyToSend: false })
  },
  onFeedbackInput(e) {
    const feedback = e.detail.value
    this.setData({ feedback, feedbackCount: feedback.length, readyToSend: false })
  },
  submitFeedback() {
    const content = this.data.feedback.trim()
    if (!content) {
      wx.showToast({ title: '请先填写反馈内容', icon: 'none' })
      return
    }

    try {
      const feedbackList = wx.getStorageSync('userFeedback') || []
      feedbackList.unshift({
        category: this.data.selectedCategory,
        content,
        createdAt: new Date().toISOString()
      })
      wx.setStorageSync('userFeedback', feedbackList.slice(0, 50))
      this.setData({
        readyToSend: true,
        feedbackText: `星幕演示 · 意见反馈\n接待请求：请客服管理员处理\n类型：${this.data.selectedCategory}\n内容：${content}`
      })
      wx.showToast({ title: '已保存，请复制后发给客服', icon: 'none' })
    } catch (error) {
      wx.showToast({ title: '暂时无法保存，请稍后重试', icon: 'none' })
    }
  },
  copyFeedback() {
    copyText(this.data.feedbackText)
  }
})
