import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { clearLastAwarded } from '../../../redux/slices/profileSlice'
import styles from './AchievementModal.module.css'
import { ALL_ACHIEVEMENTS } from '../../../constants/achievements'
import defaultIcon from '../../../assets/images/achievements/first_step.png'

const AchievementModal = () => {
  const dispatch = useDispatch()
  const lastAwarded = useSelector(
    (state) => state.profile.lastAwarded,
  )

  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    if (lastAwarded && lastAwarded.code) {
      const timer = setTimeout(() => {
        setShowModal(true)
      }, 1500)

      return () => clearTimeout(timer)
    } else {
      setShowModal(false)
    }
  }, [lastAwarded])

  const isVisible = Boolean(
    lastAwarded && lastAwarded.code && showModal,
  )

  // Блокируем скролл страницы, пока открыта модалка достижения
  useEffect(() => {
    if (!isVisible) return

    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    const handleKeyDown = (evt) => {
      if (evt.key === 'Escape') {
        dispatch(clearLastAwarded())
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = prevBodyOverflow || ''
      document.documentElement.style.overflow = prevHtmlOverflow || ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isVisible, dispatch])

  if (!isVisible) return null

  const findedAch = ALL_ACHIEVEMENTS.find(
    (el) => el.code === lastAwarded.code,
  )
  const avatarSrc = findedAch ? findedAch.icon : defaultIcon

  return (
    <div
      className={styles.overlay}
      onClick={() => dispatch(clearLastAwarded())}
    >
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.shine} />
        <span className={styles.badge}>ПОЗДРАВЛЯЕМ!</span>

        <div className={styles.icon_container}>
          <img src={avatarSrc} className={styles.img} alt="award" />
        </div>

        <h2 className={styles.title}>{lastAwarded.title}</h2>
        <p className={styles.text}>
          Вы разблокировали новое достижение!
        </p>

        <button
          className={styles.btn}
          onClick={() => dispatch(clearLastAwarded())}
        >
          Забрать награду
        </button>
      </div>
    </div>
  )
}

export default AchievementModal
