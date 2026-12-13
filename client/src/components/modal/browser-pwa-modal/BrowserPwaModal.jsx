import React, { useEffect } from 'react'
import {
  IoClose,
  IoEllipsisVertical,
  IoDownloadOutline,
  IoBookmarkOutline,
} from 'react-icons/io5'
import { MdInstallDesktop } from 'react-icons/md'
import styles from './BrowserPwaModal.module.css'

const BrowserPwaModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal_card}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles.close_btn}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <IoClose size={22} />
        </button>

        <div className={styles.header_icon}>
          <MdInstallDesktop size={28} />
        </div>

        <h3 className={styles.title}>Как установить Говорикс</h3>
        <p className={styles.subtitle}>
          Вы можете добавить приложение на экран смартфона или рабочий стол компьютера вручную:
        </p>

        <ol className={styles.steps_list}>
          <li className={styles.step_item}>
            <span className={styles.step_icon}>
              <IoDownloadOutline size={20} />
            </span>
            <span>
              <strong>Chrome / Яндекс / Edge (на ПК):</strong> нажмите на значок установки (монитор со стрелкой) в правой части адресной строки.
            </span>
          </li>

          <li className={styles.step_item}>
            <span className={styles.step_icon}>
              <IoEllipsisVertical size={20} />
            </span>
            <span>
              <strong>На смартфоне (Android):</strong> откройте меню браузера (<strong>⋮</strong>) и выберите{' '}
              <strong>«Установить приложение»</strong> или{' '}
              <strong>«Добавить на главный экран»</strong>.
            </span>
          </li>

          <li className={styles.step_item}>
            <span className={styles.step_icon}>
              <IoBookmarkOutline size={20} />
            </span>
            <span>
              <strong>Opera / Firefox:</strong> добавьте сайт в закладки или на экспресс-панель для быстрого запуска.
            </span>
          </li>
        </ol>

        <button
          type="button"
          className={styles.confirm_btn}
          onClick={onClose}
        >
          Понятно
        </button>
      </div>
    </div>
  )
}

export default BrowserPwaModal
