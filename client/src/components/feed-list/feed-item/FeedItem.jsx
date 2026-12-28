import React, { useMemo } from 'react'
import AvatarOrPlaceholder from '../../avatar-or-placeholder/AvatarOrPlaceholder'
import { formatFeedEvent } from '../../../utils/feedEventFormatter'
import styles from './FeedItem.module.css'

const FeedItem = ({ event, onCongratulate }) => {
  const presentation = useMemo(
    () => formatFeedEvent(event, styles),
    [event],
  )

  const formattedTime = useMemo(
    () =>
      new Date(event.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    [event.createdAt],
  )

  if (!presentation) return null

  const isPremiumAuthor = event.author?.isPremium

  return (
    <div className={styles.feed_item}>
      {/* Аватар с золотым ободком для премиум-пользователей */}
      <div
        className={`${styles.avatar_wrapper} ${isPremiumAuthor ? styles.avatar_premium : ''}`}
      >
        <AvatarOrPlaceholder user={event.author} sizeClass="size_s" />
      </div>

      {/* Контентная зона события */}
      <div className={styles.content_zone}>
        <div className={styles.text_line}>
          <strong className={styles.author_name}>
            {event.author?.displayName}
          </strong>{' '}
          <span className={styles.event_icon}>
            {presentation.icon}
          </span>{' '}
          {presentation.richContent}
        </div>
        <span className={styles.time_label}>{formattedTime}</span>
      </div>

      {/* Социальная кнопка "Огонек" */}
      <button
        className={`${styles.fire_btn} ${event.isCongratulatedByMe ? styles.fire_btn_active : ''}`}
        onClick={() => onCongratulate(event.id)}
        disabled={event.isCongratulatedByMe}
        title={
          event.isCongratulatedByMe
            ? 'Вы уже поддержали'
            : 'Зажечь огонь поддержки!'
        }
      >
        <span className={styles.fire_emoji}>🔥</span>
        {event.congratulationsCount > 0 && (
          <span className={styles.fire_count}>
            {event.congratulationsCount}
          </span>
        )}
      </button>
    </div>
  )
}

export default FeedItem
