import React, { useEffect } from 'react'
import styles from './Modal.module.css'

const Modal = ({ active, onClose, children }) => {
  useEffect(() => {
    if (active) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    const closeModal = (evt) => {
      if (evt.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', closeModal)

    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', closeModal)
    }
  }, [active, onClose])

  return (
    <div
      className={
        active ? `${styles.modal} ${styles.active}` : styles.modal
      }
      onClick={onClose}
    >
      <div
        className={
          active
            ? `${styles.modal__content} ${styles.active}`
            : styles.modal__content
        }
        onClick={(evt) => evt.stopPropagation()}
      >
        <div className={styles.modal__header}>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Закрыть окно"
          >
            &times;
          </button>
        </div>

        <div className={styles.modal__body}>{children}</div>
      </div>
    </div>
  )
}

export default Modal
