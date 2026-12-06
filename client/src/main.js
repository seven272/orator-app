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
  // Запрещаем случайное закрытие свайпом вниз во время прохождения тренажеров
  if (tg.disableVerticalSwipes) {
    tg.disableVerticalSwipes()
  }
}

createRoot(document.getElementById('root')).render(<AppConfig />)
