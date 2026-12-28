import React, { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { message } from 'antd'
import {
  fetchFeedEvents,
  fetchSendCongratulation,
} from '../../redux/slices/feedSlice'
import FeedItem from './feed-item/FeedItem'
import styles from './FeedList.module.css'

const FeedList = () => {
  const dispatch = useDispatch()

  const { user: currentUser } = useSelector((state) => state.auth)
  const isAuthenticated = Boolean(currentUser)

  const { events, status, error } = useSelector((state) => state.feed)

  useEffect(() => {
    dispatch(fetchFeedEvents())
  }, [dispatch])

  const handleCongratulate = useCallback(
    async (eventId) => {
      if (!isAuthenticated) {
        message.warning(
          'Войдите в аккаунт, чтобы поддерживать успехи других ораторов!',
        )
        return
      }

      try {
        await dispatch(fetchSendCongratulation(eventId)).unwrap()
      } catch (err) {
        message.error(err || 'Не удалось отправить реакцию')
      }
    },
    [dispatch, isAuthenticated],
  )

  if (status === 'loading' && events.length === 0) {
    return (
      <div className={styles.feed_loader}>
        Слушаем пульс сообщества...
      </div>
    )
  }

  if (status === 'failed' && events.length === 0) {
    return (
      <div className={styles.feed_error}>
        {error || 'Ошибка загрузки активности'}
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className={styles.feed_empty}>
        Пока здесь тихо. Стань первым, кто совершит прорыв сегодня!
      </div>
    )
  }

  return (
    <div className={styles.feed_container}>
      {events.map((event) => (
        <FeedItem
          key={event.id}
          event={event}
          onCongratulate={handleCongratulate}
        />
      ))}
    </div>
  )
}

export default FeedList
