import { useEffect, useState } from 'react'
import vkBridge, {
  parseURLSearchParamsForGetLaunchParams,
} from '@vkontakte/vk-bridge'
import {
  useAdaptivity,
  useAppearance,
  useInsets,
} from '@vkontakte/vk-bridge-react'
import {
  AdaptivityProvider,
  ConfigProvider,
  AppRoot,
} from '@vkontakte/vkui'
import { RouterProvider } from 'react-router-dom'
import { Provider } from 'react-redux'
import '@vkontakte/vkui/dist/vkui.css'

import transformVKBridgeAdaptivity from './utils/vk-utils/transformVKBridgeAdaptivity'
import router from './router/AppRoutes'
import store from './redux/store'
import { usePlatformEnvironment } from './hooks/usePlatformEnvironment'
import './assets/styles/index.css'

const AppConfig = () => {
  const vkBridgeAppearance = useAppearance() || undefined
  const vkBridgeInsets = useInsets() || undefined
  const adaptivity = transformVKBridgeAdaptivity(useAdaptivity())
  const { vk_platform } = parseURLSearchParamsForGetLaunchParams(
    window.location.search,
  )
  const { isVkEnvironment } = usePlatformEnvironment()

  const tg = window.Telegram?.WebApp
  const isTelegram = Boolean(
    (tg && tg.initData) || sessionStorage.getItem('govorix_is_tg') === '1',
  )

  const [tgAppearance, setTgAppearance] = useState(
    isTelegram ? tg?.colorScheme : undefined,
  )

  useEffect(() => {
    if (!isTelegram || !tg?.onEvent) return

    const handleThemeChange = () => {
      setTgAppearance(tg.colorScheme)
    }

    tg.onEvent('themeChanged', handleThemeChange)
    return () => tg.offEvent('themeChanged', handleThemeChange)
  }, [isTelegram, tg])

  const tgInsets = isTelegram
    ? {
        top: (tg?.safeAreaInset?.top || 0) + (tg?.contentSafeAreaInset?.top || 0),
        bottom: tg?.safeAreaInset?.bottom || 0,
        left: tg?.safeAreaInset?.left || 0,
        right: tg?.safeAreaInset?.right || 0,
      }
    : undefined

  return (
    <ConfigProvider
      appearance={isTelegram ? tgAppearance : vkBridgeAppearance}
      platform={vk_platform === 'desktop_web' ? 'vkcom' : undefined}
      isWebView={vkBridge.isWebView() || isTelegram}
      hasCustomPanelHeaderAfter={true}
    >
      <AdaptivityProvider {...adaptivity}>
        <AppRoot
            mode={isVkEnvironment ? 'full' : 'partial'}
  safeAreaInsets={isTelegram ? tgInsets : vkBridgeInsets}
        >
          <Provider store={store}>
            <RouterProvider router={router} />
          </Provider>
        </AppRoot>
      </AdaptivityProvider>
    </ConfigProvider>
  )
}

export default AppConfig
