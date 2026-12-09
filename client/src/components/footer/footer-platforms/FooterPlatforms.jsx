import React from 'react'
import { Tooltip } from 'antd'
import { FaVk, FaTelegram, FaGooglePlay } from 'react-icons/fa6'
import { MdInstallMobile, MdCheckCircle } from 'react-icons/md'
import { RiStore2Fill } from 'react-icons/ri'

import styles from './FooterPlatforms.module.css'

const VK_MINI_APP_URL = 'https://vk.ru/app54762318' // Подставьте вашу ссылку на ВК Mini App
const TG_MINI_APP_URL = 'https://t.me/GovorixBot/govorix'

const FooterPlatforms = ({ isInstalled, onPwaInstallClick }) => {
  const pwaTooltipTitle = isInstalled
    ? 'Приложение уже установлено'
    : 'Установить на экран телефона'

  return (
    <div className={styles.platforms_wrapper}>
      <span className={styles.platforms_label}>Приложение на площадках</span>

      <div className={styles.platforms_list}>
        {/* 1. Установка на экран (PWA) */}
        <Tooltip title={pwaTooltipTitle} placement="top">
          <button
            type="button"
            aria-label={pwaTooltipTitle}
            className={`${styles.icon_btn} ${styles.pwa_btn} ${isInstalled ? styles.installed : ''}`}
            onClick={onPwaInstallClick}
          >
            {isInstalled ? (
              <MdCheckCircle size={18} />
            ) : (
              <MdInstallMobile size={18} />
            )}
          </button>
        </Tooltip>

        {/* 2. ВКонтакте */}
        <Tooltip title="Открыть во ВКонтакте" placement="top">
          <a
            href={VK_MINI_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ВКонтакте"
            className={styles.icon_btn}
          >
            <FaVk size={17} />
          </a>
        </Tooltip>

        {/* 3. Telegram */}
        <Tooltip title="Открыть в Telegram" placement="top">
          <a
            href={TG_MINI_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
            className={styles.icon_btn}
          >
            <FaTelegram size={17} />
          </a>
        </Tooltip>

        {/* 4. RuStore (Скоро) */}
        <Tooltip title="Скоро в RuStore" placement="top">
          <span
            aria-label="Скоро в RuStore"
            className={`${styles.icon_btn} ${styles.coming_soon}`}
          >
            <RiStore2Fill size={17} />
          </span>
        </Tooltip>

        {/* 5. Google Play (Скоро) */}
        <Tooltip title="Скоро в Google Play" placement="top">
          <span
            aria-label="Скоро в Google Play"
            className={`${styles.icon_btn} ${styles.coming_soon}`}
          >
            <FaGooglePlay size={15} />
          </span>
        </Tooltip>
      </div>
    </div>
  )
}

export default FooterPlatforms
