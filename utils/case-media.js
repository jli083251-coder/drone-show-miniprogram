// 将案例的图片和视频字段统一为页面所需格式。
function resolveCaseMedia(items, includeVideo) {
  return Promise.resolve(items.map(item => {
    const cover = item.publicCoverUrl || item.cover || ''
    return {
      ...item,
      cover,
      images: item.images && item.images.length ? item.images : (cover ? [cover] : []),
      videoUrl: includeVideo ? (item.publicVideoUrl || item.videoUrl || '') : ''
    }
  }))
}

module.exports = { resolveCaseMedia }
