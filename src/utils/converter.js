/**
 * 将Vector XML转换为SVG字符串
 * @param {string} vectorXml - Android Vector Drawable XML字符串
 * @returns {string} SVG字符串
 */
export function convertVectorToSvg(vectorXml) {
  const parser = new DOMParser()
  const xmlDoc = parser.parseFromString(vectorXml, "text/xml")
  const vector = xmlDoc.querySelector('vector')
  if (!vector) throw new Error("无效的 Vector Drawable XML")
  
  const width = vector.getAttribute('android:width') || '24dp'
  const height = vector.getAttribute('android:height') || '24dp'
  const viewportWidth = vector.getAttribute('android:viewportWidth') || '24'
  const viewportHeight = vector.getAttribute('android:viewportHeight') || '24'
  
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', convertDpToPx(width))
  svg.setAttribute('height', convertDpToPx(height))
  svg.setAttribute('viewBox', `0 0 ${viewportWidth} ${viewportHeight}`)
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  
  // 添加 defs 部分用于 clip-path
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
  svg.appendChild(defs)
  
  // 处理 group 和 clip-path
  const groups = vector.querySelectorAll('group')
  groups.forEach(group => {
    const svgGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    
    // 处理 clip-path
    const clipPath = group.querySelector('clip-path')
    if (clipPath) {
      let clipPathData = clipPath.getAttribute('android:pathData') || ''
      clipPathData = cleanPathData(clipPathData)
      
      if (clipPathData) {
        const clipId = 'clip_' + Math.random().toString(36).substr(2, 9)
        const svgClipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath')
        svgClipPath.setAttribute('id', clipId)
        
        const clipPathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        clipPathElement.setAttribute('d', clipPathData)
        svgClipPath.appendChild(clipPathElement)
        
        defs.appendChild(svgClipPath)
        svgGroup.setAttribute('clip-path', `url(#${clipId})`)
      }
    }
    
    // 处理路径
    const paths = group.querySelectorAll('path')
    paths.forEach(path => {
      const svgPath = createSvgPath(path)
      svgGroup.appendChild(svgPath)
    })
    
    svg.appendChild(svgGroup)
  })
  
  // 处理不在 group 中的路径
  const paths = vector.querySelectorAll('path')
  paths.forEach(path => {
    if (!path.closest('group')) {
      const svgPath = createSvgPath(path)
      svg.appendChild(svgPath)
    }
  })
  
  return new XMLSerializer().serializeToString(svg)
}

/**
 * 清理路径数据：移除换行符和多余空格
 * @param {string} pathData - 路径数据字符串
 * @returns {string} 清理后的路径数据
 */
function cleanPathData(pathData) {
  // 移除换行符
  let cleaned = pathData.replace(/\n/g, ' ')
  // 移除多余空格（保留路径命令和数字之间的必要空格）
  cleaned = cleaned.replace(/\s+/g, ' ')
  // 移除命令字母前的空格
  cleaned = cleaned.replace(/\s([a-zA-Z])/g, '$1')
  // 确保负号前没有空格
  cleaned = cleaned.replace(/\s-/g, '-')
  return cleaned.trim()
}

/**
 * 创建SVG路径元素
 * @param {Element} pathElement - Android Vector路径元素
 * @returns {SVGPathElement} SVG路径元素
 */
function createSvgPath(pathElement) {
  const svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  
  // 清理路径数据
  let pathData = pathElement.getAttribute('android:pathData') || ''
  pathData = cleanPathData(pathData)
  svgPath.setAttribute('d', pathData)
  
  // 处理填充颜色
  const fillColor = pathElement.getAttribute('android:fillColor') || '#FF000000'
  svgPath.setAttribute('fill', convertAndroidColor(fillColor))
  
  // 处理填充规则
  const fillType = pathElement.getAttribute('android:fillType')
  if (fillType === 'evenOdd') {
    svgPath.setAttribute('fill-rule', 'evenodd')
  }
  
  return svgPath
}

/**
 * 转换Android颜色格式(ARGB)为标准RGBA
 * @param {string} androidColor - Android颜色字符串
 * @returns {string} 标准颜色字符串
 */
function convertAndroidColor(androidColor) {
  if (androidColor.startsWith('#') && androidColor.length === 9) {
    const alpha = androidColor.substring(1, 3)
    const color = androidColor.substring(3)
    return `#${color}${alpha}`
  }
  return androidColor
}

/**
 * 将dp值转换为px值
 * @param {string} dpValue - dp值字符串
 * @returns {string} px值字符串
 */
function convertDpToPx(dpValue) {
  const match = dpValue.match(/(\d+)(dp|px)?/)
  if (!match) return '108px' // 默认值
  
  const value = parseFloat(match[1])
  const unit = match[2] || 'dp'
  
  // 精确转换：1dp = 1.5px (72dp * 1.5 = 108px)
  return unit === 'dp' ? (value * 1.5) + 'px' : dpValue
}

/**
 * 将SVG渲染为PNG
 * @param {string} svgString - SVG字符串
 * @returns {Promise<string>} PNG数据URL
 */
export async function renderSvgToPng(svgString) {
  const blob = new Blob([svgString], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  
  const img = new Image()
  await new Promise((resolve, reject) => {
    img.onload = resolve
    img.onerror = (e) => {
      console.error('图片加载错误:', e)
      reject(new Error('SVG 渲染失败'))
    }
    img.src = url
  })
  
  const canvas = document.createElement('canvas')
  // 使用更高的分辨率
  canvas.width = img.width * 2
  canvas.height = img.height * 2
  
  const ctx = canvas.getContext('2d')
  // 平滑缩放
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.scale(2, 2)
  ctx.drawImage(img, 0, 0)
  
  const pngData = canvas.toDataURL('image/png')
  URL.revokeObjectURL(url)
  
  return pngData
}
