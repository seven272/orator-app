import React, { useState } from 'react'
import { message } from 'antd'

import FooterNav from './footer-nav/FooterNav'
import FooterPlatforms from './footer-platforms/FooterPlatforms'
import FooterLegal from './footer-legal/FooterLegal'
import IosPwaModal from '../modal/ios-pwa-modal/IosPwaModal'

import { usePlatformEnvironment } from '../../hooks/usePlatformEnvironment'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import styles from './Footer.module.css'

const Footer = () => {
  const { platformKey } = usePlatformEnvironment()
  const { canInstallDirectly, isInstalled, isIos, triggerInstall } =
    usePwaInstall()

  const [isIosModalOpen, setIsIosModalOpen] = useState(false)

  // Показываем блок площадок строго на обычном сайте (вне ВК, Telegram, RuStore и Google Play)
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
      message.info(
        'Чтобы установить приложение, откройте меню браузера (⋮) и выберите «Установить приложение» или «На экран Домой»',
      )
    }
  }

  return (
    <>
      <footer className={styles.footer_container}>
        <FooterNav />

        {isWebVersion && (
          <FooterPlatforms
            canInstallDirectly={canInstallDirectly}
            isInstalled={isInstalled}
            isIos={isIos}
            onPwaInstallClick={handlePwaClick}
          />
        )}

        <FooterLegal />
      </footer>

      <IosPwaModal
        isOpen={isIosModalOpen}
        onClose={() => setIsIosModalOpen(false)}
      />
    </>
  )
}

export default Footer
