<template>
  <div class="container">
    <h1>Android Vector → PNG 转换器</h1>
    
    <div class="instructions">
      <p><strong>使用说明：</strong></p>
      <ol>
        <li>检查下方 Vector XML（已预填您的代码）</li>
        <li>点击"转换为 PNG"按钮</li>
        <li>右侧查看转换结果并下载 PNG</li>
        <li>如果转换失败，请检查控制台错误信息</li>
      </ol>
    </div>

    <textarea v-model="vectorInput" placeholder="请输入Vector XML代码"/>
    
    <button @click="convertVectorToPng">转换为 PNG</button>
    
    <div class="preview-container">
      <div class="preview-box">
        <h3>SVG 预览</h3>
        <div v-html="svgPreview"></div>
      </div>
      
      <div class="preview-box">
        <h3>PNG 结果</h3>
        <img :src="pngPreview" alt="PNG Preview" v-show="pngPreview">
        <a :href="pngPreview" download="converted-image.png" v-show="pngPreview">
          下载 PNG 图像
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { convertVectorToSvg, renderSvgToPng } from '../utils/converter'

// 响应式状态
const vectorInput = ref(`
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="72dp"
    android:height="72dp"
    android:viewportWidth="99.53"
    android:viewportHeight="99.53">
  <group>
    <clip-path
        android:pathData="M-0.001,-0.235h100v100h-100z"/>
    <path
        android:fillColor="#FF000000"
        android:pathData="M69.999,7.765L17.999,7.765A10,10 0,0 0,7.999 17.765L7.999,69.765A10,10 0,0 0,17.999 79.765h2v8L15.999,87.765A16,16 0,0 1,-0.001 71.765L-0.001,15.765A16,16 0,0 1,15.999 -0.235L71.999,-0.235A16,16 0,0 1,87.999 15.765L79.799,15.765A10,10 0,0 0,69.999 7.765ZM19.999,19.765L59.999,19.765a4,4 0,0 1,0 8L19.999,27.765A4,4 0,0 1,19.999 19.765ZM19.999,52.765h4a4,4 0,0 1,0 8L19.999,60.765A4,4 0,0 1,19.999 52.765ZM19.999,35.765L35.999,35.765a4,4 0,0 1,0 8L19.999,43.765A4,4 0,0 1,19.999 35.765ZM69.999,79.765A10,10 0,0 0,79.999 69.765h8v2A16,16 0,0 1,71.999 87.765L69.999,87.765L69.999,79.765Z"
        android:fillType="evenOdd"/>
    <path
        android:fillColor="#FF000000"
        android:pathData="M29.299,99.12s-3.495,2.163 -5.657,0 0,-5.657 0,-5.657L29.299,76.493l5.657,-5.657L80.212,25.581a8,8 0,0 1,11.314 0l5.657,5.657a8,8 0,0 1,0 11.314L51.928,87.807 46.271,93.465ZM88.699,39.72A4,4 0,0 0,83.041 34.065L40.614,76.493l5.657,5.657ZM34.957,82.15l-4.95,10.607 10.607,-4.95Z"
        android:fillType="evenOdd"/>
  </group>
</vector>
`)
const svgPreview = ref('')
const pngPreview = ref('')

// 转换方法
const convertVectorToPng = async () => {
  try {
    const vectorXml = vectorInput.value.trim()
    if (!vectorXml) {
      alert('请输入 Vector Drawable XML')
      return
    }

    // 转换为SVG
    const svgString = convertVectorToSvg(vectorXml)
    svgPreview.value = svgString

    // 转换为PNG
    const pngDataUrl = await renderSvgToPng(svgString)
    pngPreview.value = pngDataUrl
  } catch (error) {
    alert(`转换失败: ${error.message}`)
    console.error(error)
  }
}

// 页面加载后自动转换
onMounted(() => {
  setTimeout(convertVectorToPng, 500)
})
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

h1 {
  color: #333;
  margin-bottom: 1.5em;
  text-align: center;
}

textarea {
  width: 100%;
  height: 300px;
  padding: 12px;
  margin-bottom: 20px;
  font-family: 'Consolas', monospace;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  background-color: #fafafa;
  transition: border-color 0.3s, box-shadow 0.3s;
}

textarea:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

button {
  padding: 12px 24px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: block;
  margin: 0 auto;
}

button:hover {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

button:active {
  transform: translateY(0);
}

.preview-container {
  margin-top: 30px;
  display: flex;
  gap: 24px;
}

.preview-box {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  flex: 1;
  overflow: auto;
  text-align: center;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.3s ease;
}

.preview-box:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.preview-box h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.2em;
}

:deep(svg) {
  max-width: 100%;
  max-height: 300px;
  margin: 10px 0;
}

img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

a {
  display: inline-block;
  margin-top: 15px;
  padding: 8px 16px;
  color: #2196F3;
  text-decoration: none;
  font-weight: 500;
  border: 1px solid #2196F3;
  border-radius: 4px;
  transition: all 0.3s ease;
}

a:hover {
  background-color: #2196F3;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(33, 150, 243, 0.2);
}

.instructions {
  background-color: #f8f9fa;
  padding: 16px 20px;
  border-radius: 8px;
  margin-bottom: 24px;
  border: 1px solid #e9ecef;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.instructions strong {
  color: #2C3E50;
  display: block;
  margin-bottom: 8px;
  font-size: 1.1em;
}

.instructions ol {
  margin: 0;
  padding-left: 20px;
}

.instructions li {
  margin-bottom: 8px;
  color: #495057;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .preview-container {
    flex-direction: column;
  }
  
  .preview-box {
    margin-bottom: 20px;
  }
}
</style>
