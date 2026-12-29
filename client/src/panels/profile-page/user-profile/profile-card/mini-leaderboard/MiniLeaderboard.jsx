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

  const { globalList, globalCurrentUser, status } = useSelector(
    (state) => state.leaderboard,
  )
  const authUser = useSelector((state) => state.auth.user)
  const [brokenAvatar, setBrokenAvatar] = useState(false)

  // Загружаем рейтинг строго один раз при начальном статусе 'idle'
  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchLeaderboard('global'))
    }
  }, [dispatch, status])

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

  const isEmptyState =
    !currentUser && (!globalList || globalList.length === 0)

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
      ) : status === 'failed' ? (
        <div className={styles.inner_loading}>
          Не удалось загрузить рейтинг
        </div>
      ) : isEmptyState ? (
        <div className={styles.inner_loading}>
          Рейтинг пока пуст. Войдите в аккаунт и выполните первое
          задание, чтобы занять место в таблице лидеров!
        </div>
      ) : !currentUser ? (
        <div className={styles.inner_loading}>
          Войдите в аккаунт, чтобы отслеживать свою позицию в общем
          рейтинге.
        </div>
      ) : (
        <div className={styles.leaderboard_mini_list}>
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

