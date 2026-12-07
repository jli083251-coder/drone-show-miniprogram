const { data } = require('./cases.js')

function getCaseShowImages(id) {
  const item = data.find(entry => entry.id === id)
  return item ? item.images : []
}

module.exports = { getCaseShowImages }
