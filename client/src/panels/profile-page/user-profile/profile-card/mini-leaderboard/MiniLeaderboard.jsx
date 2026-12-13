import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { FaCrown, FaChevronRight } from 'react-icons/fa'

import { fetchLeaderboard } from '../../../../../redux/slices/leaderboardSlice'
import { isValidAvatar } from '../../../../../utils/checkValidAvatar'
import { getMediaUrl } from '../../../../../utils/getMediaUrl'
import styles from './MiniLeaderboard.module.css'

const MiniLeaderboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Берем данные из leaderboardSlice так же, как в основном компоненте Leaderboard
  const { globalList, globalCurrentUser, status } = useSelector(
    (state) => state.leaderboard,
  )
  // Легкий фоллбек на авторизованного пользователя
  const authUser = useSelector((state) => state.auth.user)
  const [brokenAvatar, setBrokenAvatar] = useState(false)

  useEffect(() => {
    if (!globalList || globalList.length === 0) {
      dispatch(fetchLeaderboard('global'))
    }
  }, [dispatch, globalList])

  const currentUser = globalCurrentUser || authUser

  const rankNumber =
    currentUser?.rank || currentUser?.progression?.level
      ? 'В рейтинге'
      : '#—'
  const userRank = currentUser?.rank
    ? `#${currentUser.rank}`
    : rankNumber
  const userScore = currentUser?.score ?? currentUser?.xp ?? 0
  const isPremium = Boolean(currentUser?.isPremium)

  const displayName = currentUser?.displayName || 'Аноним'
  const rawAvatar =
    typeof currentUser?.avatar === 'string' ? currentUser.avatar : ''
  const isValid = isValidAvatar(rawAvatar)
  const avatarUrl = isValid ? getMediaUrl(rawAvatar) : ''

  useEffect(() => {
    setBrokenAvatar(false)
  }, [avatarUrl])

  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' }
  const displayRank =
    currentUser?.rank && medals[currentUser.rank]
      ? medals[currentUser.rank]
      : userRank

  return (
    <div className={styles.leaderboard_wrapper}>
      {/* Шапка блока */}
      <div className={styles.leaderboard_header}>
        <div className={styles.leaderboard_title}>
          <FaCrown className={styles.icon_crown} />
          <span>Ваше место в рейтинге</span>
        </div>
      </div>

      {status === 'loading' ? (
        <div className={styles.inner_loading}>
          Загрузка вашей позиции...
        </div>
      ) : (
        <div className={styles.leaderboard_mini_list}>
          {/* Отображаем строго одну карточку текущего пользователя */}
          <div
            className={`
              ${styles.leaderboard_row} 
              ${styles.row_current} 
              ${isPremium ? styles.row_premium : ''}
            `}
          >
            <span className={styles.user_rank}>{displayRank}</span>

            {isValid && avatarUrl && !brokenAvatar ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className={styles.avatar}
                loading="lazy"
                onError={() => setBrokenAvatar(true)}
              />
            ) : (
              <div className={styles.avatar_fallback}>
                {displayName.charAt(0).toUpperCase() || 'А'}
              </div>
            )}

            <div className={styles.name_container}>
              <span className={styles.user_name}>
                {displayName} (Вы)
              </span>
              {isPremium && (
                <span className={styles.premium_badge}>PRO</span>
              )}
            </div>

            <span className={styles.user_points}>
              {userScore.toLocaleString()} XP
            </span>
          </div>
        </div>
      )}

      {/* Кнопка перехода на полный экран лидерборда */}
      <button
        type="button"
        className={styles.more_btn}
        onClick={() =>
          navigate('/community', { state: { defaultTab: 'rating' } })
        }
      >
        <span>Смотреть весь рейтинг</span>
        <FaChevronRight className={styles.icon_arrow} />
      </button>
    </div>
  )
}

export default MiniLeaderboard

