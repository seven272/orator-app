import React, { useState } from 'react'
import { message } from 'antd'

import FooterNav from './footer-nav/FooterNav'
import FooterPlatforms from './footer-platforms/FooterPlatforms'
import FooterLegal from './footer-legal/FooterLegal'
import IosPwaModal from '../modal/ios-pwa-modal/IosPwaModal'
import BrowserPwaModal from '../modal/browser-pwa-modal/BrowserPwaModal'
import { usePlatformEnvironment } from '../../hooks/usePlatformEnvironment'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import styles from './Footer.module.css'

const Footer = () => {
  const { platformKey } = usePlatformEnvironment()
  const { isInstalled, triggerInstall } = usePwaInstall()

  const [isIosModalOpen, setIsIosModalOpen] = useState(false)
  const [isBrowserModalOpen, setIsBrowserModalOpen] = useState(false)

  const isWebVersion = platformKey === 'web'

  const handlePwaClick = async () => {
    if (isInstalled) {
      message.info('Приложение Говорикс уже установлено на ваше устройство')
      return
    }

    const result = await triggerInstall()

    if (result === 'ios_guide') {
      setIsIosModalOpen(true)
    } else if (result === 'unavailable') {
      setIsBrowserModalOpen(true)
    } else if (result === 'dismissed') {
      message.info(
        'Установить приложение можно в любой момент через меню браузера (⋮)',
      )
    }
  }

  return (
    <>
      <footer className={styles.footer_container}>
        <FooterNav />

        {isWebVersion && (
          <FooterPlatforms
            isInstalled={isInstalled}
            onPwaInstallClick={handlePwaClick}
          />
        )}

        <FooterLegal />
      </footer>

      <IosPwaModal
        isOpen={isIosModalOpen}
        onClose={() => setIsIosModalOpen(false)}
      />

      <BrowserPwaModal
        isOpen={isBrowserModalOpen}
        onClose={() => setIsBrowserModalOpen(false)}
      />
    </>
  )
}

export default Footer
