import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchCheckInviteToken,
  fetchJoinLiveRoom,
} from '../../../redux/slices/liveDuelSlice'
import { checkIsAuth } from '../../../redux/slices/authSlice'
import AvatarOrPlaceholder from '../../../components/avatar-or-placeholder/AvatarOrPlaceholder'
import styles from './LiveDuelJoinHandler.module.css'

const LiveDuelJoinHandler = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token } = useParams()

  const isAuth = useSelector(checkIsAuth)
  const isAuthLoading = useSelector((state) => state.auth.isLoading)

  const [checking, setChecking] = useState(true)
  const [inviteError, setInviteError] = useState(null)
  const [hostUser, setHostUser] = useState(null)

  const { loading: joiningLoading, error: joiningError } =
    useSelector((state) => state.liveDuel)

  useEffect(() => {
    if (isAuthLoading) return

    if (!token) {
      setInviteError('Токен приглашения отсутствует.')
      setChecking(false)
      return
    }

    dispatch(fetchCheckInviteToken({ token }))
      .unwrap()
      .then((res) => {
        // Если участник обновил страницу посреди дуэли — сразу возвращаем в комнату
        if (res.alreadyJoined && isAuth) {
          dispatch(fetchJoinLiveRoom({ inviteToken: token }))
            .unwrap()
            .then(() => navigate('/live-duel', { replace: true }))
            .catch(() => setChecking(false))
          return
        }

        setHostUser(res.room?.userA)
        setChecking(false)
      })
      .catch((err) => {
        setInviteError(
          typeof err === 'string'
            ? err
            : err?.message || 'Ссылка недействительна или устарела.',
        )
        setChecking(false)
      })
  }, [token, isAuthLoading, isAuth, dispatch, navigate])

  const handleConfirmJoin = () => {
    if (!isAuth) {
      navigate('/live-duel')
      return
    }

    dispatch(fetchJoinLiveRoom({ inviteToken: token }))
      .unwrap()
      .then(() => {
        navigate('/live-duel', { replace: true })
      })
      .catch(() => {})
  }

  const handleGoBack = () => {
    navigate('/live-duel')
  }

  if (checking || isAuthLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.statusText}>Проверка ссылки...</div>
      </div>
    )
  }

  if (inviteError || joiningError) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2 className={`${styles.title} ${styles.errorTitle}`}>
            Не удалось подключиться
          </h2>
          <p className={styles.subtitle}>
            {inviteError || joiningError}
          </p>
          <button
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={handleGoBack}
          >
            Вернуться в меню
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.avatarWrapper}>
          <AvatarOrPlaceholder user={hostUser} sizeClass="size_l" />
        </div>

        <h2 className={styles.title}>Вас вызывают на дуэль!</h2>
        <p className={styles.subtitle}>
          Пользователь{' '}
          <strong>{hostUser?.displayName || 'Оратор'}</strong>{' '}
          приглашает вас на баттл.
        </p>

        {!isAuth ? (
          <div className={styles.actions}>
            <button
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={handleConfirmJoin}
            >
              Войти и принять вызов
            </button>
            <button
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={handleGoBack}
            >
              На главную дуэлей
            </button>
          </div>
        ) : (
          <div className={styles.actions}>
            <button
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={handleConfirmJoin}
              disabled={joiningLoading}
            >
              {joiningLoading ? 'Вход...' : 'Принять вызов'}
            </button>
            <button
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={handleGoBack}
              disabled={joiningLoading}
            >
              Отклонить
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default LiveDuelJoinHandler
