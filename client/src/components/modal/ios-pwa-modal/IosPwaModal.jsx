import React, { useEffect } from 'react'
import { IoShareOutline, IoAddCircleOutline, IoClose } from 'react-icons/io5'
import { FaApple } from 'react-icons/fa6'
import styles from './IosPwaModal.module.css'

const IosPwaModal = ({ isOpen, onClose }) => {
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
          <FaApple size={28} />
        </div>

        <h3 className={styles.title}>Установить Говорикс на iPhone</h3>
        <p className={styles.subtitle}>
          Добавьте приложение на экран «Домой» для быстрого запуска на весь экран без рамок браузера:
        </p>

        <ol className={styles.steps_list}>
          <li className={styles.step_item}>
            <span className={styles.step_icon}>
              <IoShareOutline size={20} />
            </span>
            <span>
              Нажмите кнопку <strong>«Поделиться»</strong> на нижней панели браузера Safari.
            </span>
          </li>

          <li className={styles.step_item}>
            <span className={styles.step_icon}>
              <IoAddCircleOutline size={20} />
            </span>
            <span>
              Пролистайте меню вниз и выберите{' '}
              <strong>«На экран „Домой“»</strong>, затем нажмите{' '}
              <strong>«Добавить»</strong>.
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

export default IosPwaModal
