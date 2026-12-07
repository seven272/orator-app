import { createRoot } from 'react-dom/client'
import vkBridge from '@vkontakte/vk-bridge'
import AppConfig from './AppConfig.jsx'

// 📌 1. Инициализация VK Bridge
if (vkBridge.isWebView() || window.location.search.includes('vk_')) {
  vkBridge.send('VKWebAppInit').catch((err) => console.log('VK Bridge Init Error:', err))
}

// 📌 2. Инициализация Telegram Mini App
const tg = window.Telegram?.WebApp
if (tg && tg.initData) {
  tg.ready()
  tg.expand()
  if (tg.disableVerticalSwipes) {
    tg.disableVerticalSwipes()
  }

  // Сбрасываем #tgWebAppData=... на корень, чтобы HashRouter не выдавал 404
  if (window.location.hash.includes('tgWebAppData')) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search + '#/')
  }
}

createRoot(document.getElementById('root')).render(<AppConfig />)
