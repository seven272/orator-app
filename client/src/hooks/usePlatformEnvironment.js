import { useMemo } from 'react'

/**
 * Хук для детального определения среды запуска приложения и конкретной платформы
 * Поддерживает: независимый сайт (Web), VK Desktop, VK Mobile Web, нативные клиенты VK (iOS/Android), Telegram и RuStore
 * @returns {Object} {
 *   isVkEnvironment: boolean,   // Запущено ли приложение внутри экосистемы ВКонтакте
 *   isVkMobile: boolean,        // Любая мобильная среда ВК (включая мобильный браузер mobile_web)
 *   isVkNativeMobile: boolean,  // Строго нативные приложения ВК (iOS / Android), где действуют жесткие правила сторов
 *   vkPlatform: string | null,  // Сырое значение параметра vk_platform из URL запуска
 *   platformKey: string         // Единый ключ среды для матрицы PaymentPolicy ('web' | 'vk_web' | 'vk_native_mobile' | 'telegram' | 'rustore')
 * }
 */ 

const usePlatformEnvironment = () => {
  return useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        isVkEnvironment: false,
        isVkMobile: false,
        isVkNativeMobile: false,
        isTelegramEnvironment: false,
        vkPlatform: null,
        platformKey: 'web',
      }
    }

    const searchParams = new URLSearchParams(window.location.search)
    const vkAppId = searchParams.get('vk_app_id')
    const vkPlatformParam = searchParams.get('vk_platform')

    // 1. Проверка ВКонтакте
    const isVkEnvironment = Boolean(
      vkAppId ||
      searchParams.has('vk_viewer_id') ||
      searchParams.has('vk_user_id'),
    )

    let vkPlatform = null
    if (isVkEnvironment) {
      vkPlatform = vkPlatformParam || 'unknown'
    }

    const allVkMobilePlatforms = [
      'mobile_android',
      'mobile_iphone',
      'mobile_ipad',
      'mobile_web',
    ]
    const isVkMobile =
      isVkEnvironment && allVkMobilePlatforms.includes(vkPlatform)

    const nativeVkMobilePlatforms = [
      'mobile_android',
      'mobile_iphone',
      'mobile_ipad',
    ]
    const isVkNativeMobile =
      isVkEnvironment && nativeVkMobilePlatforms.includes(vkPlatform)

    // 2. Проверка Telegram Mini App
    const isTelegramEnvironment = Boolean(
      !isVkEnvironment &&
      (window.Telegram?.WebApp?.initData ||
        sessionStorage.getItem('govorix_is_tg') === '1'),
    )

    // 3. Единый ключ платформы для PaymentPolicy
    let platformKey = 'web'

    if (isVkEnvironment) {
      platformKey = isVkNativeMobile ? 'vk_native_mobile' : 'vk_web'
    } else if (isTelegramEnvironment) {
      platformKey = 'telegram'
    } else if (
      import.meta.env.VITE_APP_STORE === 'rustore' ||
      searchParams.get('platform') === 'rustore' ||
      Boolean(window.RuStorePay)
    ) {
      platformKey = 'rustore'
    }

    return {
      isVkEnvironment,
      isVkMobile,
      isVkNativeMobile,
      isTelegramEnvironment,
      vkPlatform,
      platformKey,
    }
  }, [])
} 

export { usePlatformEnvironment }
