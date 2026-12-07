Component({
  properties: {
    case: {
      type: Object,
      value: {}
    }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap', { case: this.data.case })
    }
  }
})
