import { useState, useEffect } from 'react'

export const usePwaInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isIos, setIsIos] = useState(false)

  useEffect(() => {
    // 1. Проверяем, запущено ли приложение уже как установленное PWA (standalone)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true

    setIsInstalled(isStandalone)

    // 2. Определяем iOS (iPhone / iPad) для показа инструкции по Safari
    const userAgent = window.navigator.userAgent.toLowerCase()
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent)
    setIsIos(isIosDevice)

    // 3. Перехватываем системное событие установки в Chrome / Яндекс / Edge
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      )
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  // Запуск системного диалога установки (возвращает 'accepted' | 'dismissed' | 'ios_guide' | 'unavailable')
  const triggerInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
      }
      return outcome
    }

    if (isIos && !isInstalled) {
      return 'ios_guide'
    }

    return 'unavailable'
  }

  return {
    canInstallDirectly: Boolean(deferredPrompt),
    isInstalled,
    isIos,
    triggerInstall,
  }
}
