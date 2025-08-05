import { app, BrowserWindow } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const isDev = process.env.NODE_ENV === 'development'

/**
 * 创建主窗口
 */
async function createWindow() {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  // 根据环境加载不同地址
  try {
    if (isDev) {
      // 开发环境
      await win.loadURL('http://localhost:5173')
      win.webContents.openDevTools()
    } else {
      // 生产环境
      await win.loadFile(path.join(__dirname, '../dist/index.html'))
    }
  } catch (err) {
    console.error('加载页面失败:', err)
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
