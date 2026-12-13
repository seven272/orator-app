import { useState, useEffect } from 'react'
import { FaUser } from 'react-icons/fa'
import styles from './AvatarOrPlaceholder.module.css'
import { isValidAvatar } from '../../utils/checkValidAvatar'
import { getMediaUrl } from '../../utils/getMediaUrl'

const AvatarOrPlaceholder = ({
  user,
  sizeClass = 'size_m',
  onClick,
}) => {
  const [brokenAvatar, setBrokenAvatar] = useState(false)

  // сброс при смене аватара у того же пользователя
  useEffect(() => {
    setBrokenAvatar(false)
  }, [user?.avatar])

  // 1. Неавторизованный
  if (!user) { 
    return (
      <div
        className={`${styles.avatar_base} ${styles[sizeClass]} ${styles.unauth_bg}`}
        onClick={onClick}
      >
        <FaUser className={styles.svg_icon} />
      </div>
    )
  }

  const { avatar, displayName } = user
  const isValid = isValidAvatar(avatar)
  const avatarUrl = isValid ? getMediaUrl(avatar) : ''
  const fallbackBase = `${styles.avatar_base} ${styles[sizeClass]}`

  // 2. Реальный аватар
  if (isValid && !brokenAvatar) {
    return (
      <img
        src={avatarUrl}
        alt={displayName || 'Пользователь'}
        className={`${fallbackBase} ${styles.img_style}`}
        onClick={onClick}
        loading="lazy"
        onError={() => setBrokenAvatar(true)}
      />
    )
  }

  // 3. Буквенная заглушка (единая точка выхода для всех фоллбеков)
  const name = displayName || 'Orator'
  const initials = name.trim().substring(0, 2).toUpperCase()

  return (
    <div className={fallbackBase} onClick={onClick}>
      <span className={styles.initials_text}>{initials || 'А'}</span>
    </div>
  )
}

export default AvatarOrPlaceholder
