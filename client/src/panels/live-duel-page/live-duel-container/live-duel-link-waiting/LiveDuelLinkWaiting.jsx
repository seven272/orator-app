import React, { useEffect, useState, useRef, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  FiLink2,
  FiCheck,
  FiCopy,
  FiArrowLeft,
  FiSend,
} from 'react-icons/fi'
import vkBridge from '@vkontakte/vk-bridge'

import { usePlatformEnvironment } from '../../../../hooks/usePlatformEnvironment'
import {
  fetchCheckRoomStatus,
  setSearchStatus,
  resetLiveDuelState,
} from '../../../../redux/slices/liveDuelSlice'
import styles from './LiveDuelLinkWaiting.module.css'

const LiveDuelLinkWaiting = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isVkEnvironment } = usePlatformEnvironment()
  const { currentRoom } = useSelector((state) => state.liveDuel)
  const [timerSeconds, setTimerSeconds] = useState(120)
  const [isLongWaiting, setIsLongWaiting] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const countdownRef = useRef(null)
  const pollingRef = useRef(null)
  const roomId = currentRoom?._id

  const inviteUrl = useMemo(() => {
    if (!currentRoom?.inviteToken) return ''

    if (isVkEnvironment) {
      return `https://vk.ru/app54762318/#/live-duel/join/${currentRoom.inviteToken}`
    } else {
      return `${window.location.origin}/#/live-duel/join/${currentRoom.inviteToken}`
    }
  }, [currentRoom?.inviteToken, isVkEnvironment])

  useEffect(() => {
    if (!roomId) return

    countdownRef.current = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current)
          setIsLongWaiting(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    pollingRef.current = setInterval(() => {
      dispatch(fetchCheckRoomStatus({ roomId }))
        .unwrap()
        .then((res) => {
          if (res.room?.status === 'active') {
            clearInterval(countdownRef.current)
            clearInterval(pollingRef.current)
            dispatch(setSearchStatus('active'))
          }
        })
        .catch((err) => {
          console.error('Ошибка пуллинга комнаты:', err)
        })
    }, 3000)

    return () => {
      clearInterval(countdownRef.current)
      clearInterval(pollingRef.current)
    }
  }, [roomId, dispatch])

  const handleVkShare = () => {
    if (!inviteUrl) return

    if (vkBridge.supports('VKWebAppShare')) {
      vkBridge
        .send('VKWebAppShare', {
          link: inviteUrl,
        })
        .catch((error) => {
          console.error('Ошибка при нативном шеринге VK:', error)
        })
    } else {
      handleCopyLink()
    }
  }

  const handleCopyLink = () => {
    if (!inviteUrl) return
    navigator.clipboard.writeText(inviteUrl)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const handleCancelWaiting = () => {
    navigate('/live-duel')
    dispatch(setSearchStatus('idle'))
    dispatch(resetLiveDuelState())
  }

  return (
    <div className={styles.link_waiting_container}>
      <div className={styles.loader_wrapper}>
        <div className={styles.pulse_loader}>
          <FiLink2 className={styles.link_icon} />
        </div>
        <div className={styles.wave_ring}></div>
      </div>

      <h2 className={styles.matching_title}>Ожидание друга...</h2>

      {!isLongWaiting ? (
        <div className={styles.timer_badge}>
          Ссылка активна еще:{' '}
          <span className={styles.seconds_count}>
            {timerSeconds} сек
          </span>
        </div>
      ) : (
        <div className={styles.long_wait_box}>
          <p className={styles.long_wait_text}>
            Ваш оппонент задерживается. Вы можете отправить прямую
            ссылку повторно или подождать еще немного — комната
            активна до момента подключения к баттлу.
          </p>
        </div>
      )}

      <p className={styles.matching_hint}>
        {isVkEnvironment
          ? 'Отправьте приглашение собеседнику в ВКонтакте или скопируйте прямую ссылку.'
          : 'Отправьте приглашение собеседнику скопировав ссылку на дуэль.'}
      </p>

      <div className={styles.invite_actions_layout}>
        {isVkEnvironment && (
          <button
            className={styles.btn_vk_share}
            onClick={handleVkShare}
          >
            <FiSend size={18} />
            <span>Поделиться через VK</span>
          </button>
        )}

        <button
          className={`${styles.btn_clipboard_copy} ${isCopied ? styles.copied : ''}`}
          onClick={handleCopyLink}
        >
          {isCopied ? <FiCheck size={18} /> : <FiCopy size={18} />}
          <span>
            {isCopied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
          </span>
        </button>
      </div>

      {inviteUrl && (
        <div className={styles.preview_link_box}>
          <span className={styles.preview_link_label}>
            Прямой адрес комнаты:
          </span>
          <div className={styles.preview_link_text}>{inviteUrl}</div>
        </div>
      )}

      <div className={styles.action_group}>
        <button
          className={styles.btn_cancel}
          onClick={handleCancelWaiting}
        >
          <FiArrowLeft />
          <span>Вернуться в меню</span>
        </button>
      </div>
    </div>
  )
}

export default LiveDuelLinkWaiting