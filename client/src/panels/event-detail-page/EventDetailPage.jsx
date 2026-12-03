import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { Spin, Result, Button, message } from 'antd'
import {
  TbArrowLeft,
  TbCalendar,
  TbClock,
  TbMapPin,
  TbVideo,
  TbUsers,
  TbCheck,
} from 'react-icons/tb'

import {
  fetchGetEventById,
  fetchRegisterForEvent,
  clearCurrentEvent,
} from '../../redux/slices/educationHubSlice'
import {
  fetchPaymentLink,
  fetchGetPaymentPolicy,
} from '../../redux/slices/paymentSlice'
import {
  checkIsAuth,
  checkIsVkGuest,
} from '../../redux/slices/authSlice'
import { usePlatformEnvironment } from '../../hooks/usePlatformEnvironment'
import { resolvePaymentPolicy } from '../../utils/paymentPolicy'
import {
  formatEventFullDate,
  formatEventTime,
  isEventPast,
} from '../../utils/dateFormatters'

import EventSecretPass from './event-secret-pass/EventSecretPass'
import EventBookingCard from './event-booking-card/EventBookingCard'

import styles from './EventDetailPage.module.css'

const EventDetailPage = () => {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const isAuth = useSelector(checkIsAuth)
  const isVkGuest = useSelector(checkIsVkGuest)
  const { user: authUser } = useSelector((state) => state.auth)

  const { currentEvent, isLoadingDetail, isSubmitting, error } =
    useSelector((state) => state.educationHub)
  const {
    loading: isPaymentLoading,
    paymentRules,
    isPolicyLoaded,
  } = useSelector((state) => state.payment)

  const { isVkEnvironment, platformKey } = usePlatformEnvironment()
  const { canUseYookassa, restrictionMessage } = resolvePaymentPolicy(
    platformKey,
    paymentRules,
    'event_ticket',
  )

  const isPaymentCheck = searchParams.get('payment_check') === '1'
  const [isCheckingPayment, setIsCheckingPayment] = useState(false)

  // Подгружаем правила оплаты, если они еще не в сторе
  useEffect(() => {
    if (!isPolicyLoaded) {
      dispatch(fetchGetPaymentPolicy())
    }
  }, [dispatch, isPolicyLoaded])

  // Загружаем данные мероприятия
  useEffect(() => {
    if (id) {
      dispatch(fetchGetEventById(id))
    }
    return () => {
      dispatch(clearCurrentEvent())
    }
  }, [dispatch, id])

  // Короткий поллинг при возврате с ЮKassa (?payment_check=1)
  useEffect(() => {
    if (!isPaymentCheck || !id || !isAuth) {
      return
    }

    // Если вебхук уже успел сработать до первой загрузки — сразу завершаем проверку
    if (currentEvent?.isRegistered) {
      setIsCheckingPayment(false)
      message.success('Оплата подтверждена! Билет оформлен.')
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('payment_check')
      setSearchParams(nextParams, { replace: true })
      return
    }

    setIsCheckingPayment(true)
    let attempts = 0
    const maxAttempts = 6

    const intervalId = setInterval(() => {
      attempts += 1
      dispatch(fetchGetEventById(id))

      if (attempts >= maxAttempts) {
        clearInterval(intervalId)
        setIsCheckingPayment(false)
        const nextParams = new URLSearchParams(searchParams)
        nextParams.delete('payment_check')
        setSearchParams(nextParams, { replace: true })
      }
    }, 2000)

    return () => {
      clearInterval(intervalId)
    }
  }, [
    isPaymentCheck,
    id,
    isAuth,
    currentEvent?.isRegistered,
    dispatch,
    searchParams,
    setSearchParams,
  ])

  const handleRegisterOrPay = async () => {
    if (!isAuth) {
      message.info(
        'Войдите или создайте аккаунт, чтобы оформить билет',
      )
      navigate('/auth')
      return
    }

    // Сценарий А: Бесплатное мероприятие
    if (currentEvent.priceRub === 0) {
      try {
        const res = await dispatch(
          fetchRegisterForEvent({ eventId: currentEvent._id }),
        ).unwrap()

        if (res.isFree) {
          message.success(
            res.message || 'Вы успешно записаны на мероприятие!',
          )
          dispatch(fetchGetEventById(currentEvent._id))
        }
      } catch (err) {
        message.error(err?.message || 'Не удалось оформить участие')
      }
      return
    }

    // Сценарий Б: Платное мероприятие через единый шлюз ЮKassa
    if (!canUseYookassa) {
      message.warning(restrictionMessage)
      return
    }

    try {
      const isVk =
        isVkEnvironment ||
        isVkGuest ||
        authUser?.registeredFrom === 'vk'

      const confirmationUrl = await dispatch(
        fetchPaymentLink({
          typeOrder: 'event_ticket',
          itemCode: currentEvent._id,
          isVk,
        }),
      ).unwrap()

      if (confirmationUrl) {
        window.location.assign(confirmationUrl)
      }
    } catch (err) {
      const errorText =
        typeof err === 'string'
          ? err
          : err?.message || 'Ошибка формирования платежа'
      message.error(errorText)
    }
  }

  if (isLoadingDetail && !currentEvent) {
    return (
      <div className={styles.center_box}>
        <Spin size="large" />
      </div>
    )
  }

  if (error || !currentEvent) {
    return (
      <div className={styles.center_box}>
        <Result
          status="404"
          title="Мероприятие не найдено"
          subTitle={
            error || 'Возможно, встреча уже прошла или была отменена.'
          }
          extra={
            <Button
              type="primary"
              onClick={() => navigate('/hub/events')}
            >
              Вернуться в Афишу
            </Button>
          }
        />
      </div>
    )
  }

  const {
    title,
    description,
    coverImage,
    format,
    city,
    startDate,
    durationMinutes,
    maxSeats,
    availableSeats,
    priceRub,
    isRegistered,
    secretLocationOrLink,
  } = currentEvent

  const isOffline = format === 'offline'
  const isPast = isEventPast(startDate, durationMinutes)
  const isSoldOut = availableSeats <= 0 && !isRegistered

  return (
    <div className={styles.detail_page}>
      <button
        type="button"
        className={styles.back_btn}
        onClick={() => navigate('/hub/events')}
      >
        <TbArrowLeft size={18} />
        <span>Все мероприятия</span>
      </button>

      <article className={styles.event_card}>
        {coverImage && (
          <div className={styles.cover_wrap}>
            <img
              src={coverImage}
              alt={title}
              className={styles.cover_img}
            />
          </div>
        )}

        <div className={styles.header_badges}>
          <span
            className={`${styles.format_badge} ${
              isOffline ? styles.badge_offline : styles.badge_online
            }`}
          >
            {isOffline ? (
              <>
                <TbMapPin size={15} /> Офлайн · {city}
              </>
            ) : (
              <>
                <TbVideo size={15} /> Онлайн-практикум
              </>
            )}
          </span>

          {isRegistered && (
            <span className={styles.ticket_active_badge}>
              <TbCheck size={15} />{' '}
              {isPast ? 'Вы участвовали' : 'Билет оформлен'}
            </span>
          )}
        </div>

        <h1 className={styles.event_title}>{title}</h1>

        {/* Сетка ключевых параметров */}
        <div className={styles.info_grid}>
          <div className={styles.info_item}>
            <TbCalendar size={18} className={styles.info_icon} />
            <div>
              <span className={styles.info_label}>Дата</span>
              <span className={styles.info_value}>
                {formatEventFullDate(startDate)}
              </span>
            </div>
          </div>

          <div className={styles.info_item}>
            <TbClock size={18} className={styles.info_icon} />
            <div>
              <span className={styles.info_label}>
                Начало и длительность
              </span>
              <span className={styles.info_value}>
                {formatEventTime(startDate)} ({durationMinutes} мин)
              </span>
            </div>
          </div>

          <div className={styles.info_item}>
            <TbUsers size={18} className={styles.info_icon} />
            <div>
              <span className={styles.info_label}>
                {isPast ? 'Участники' : 'Свободные места'}
              </span>
              <span className={styles.info_value}>
                {isPast
                  ? `${maxSeats - availableSeats} из ${maxSeats}`
                  : `${availableSeats} из ${maxSeats}`}
              </span>
            </div>
          </div>
        </div>

        {/* Закрытый пропуск с адресом/ссылкой */}
        {isRegistered && (
          <EventSecretPass
            isOffline={isOffline}
            secretLocationOrLink={secretLocationOrLink}
          />
        )}

        {/* Подробное описание программы в Markdown */}
        {description && (
          <div className={styles.description_body}>
            <ReactMarkdown>{description}</ReactMarkdown>
          </div>
        )}
      </article>

      {/* Нижняя карточка оформления билета */}
      <EventBookingCard
        priceRub={priceRub}
        isAuth={isAuth}
        isRegistered={isRegistered}
        isPast={isPast}
        isSoldOut={isSoldOut}
        isSubmitting={isSubmitting || isPaymentLoading}
        isCheckingPayment={isCheckingPayment}
        canUseYookassa={canUseYookassa}
        restrictionMessage={restrictionMessage}
        onNavigateAuth={() => navigate('/auth')}
        onRegisterOrPay={handleRegisterOrPay}
      />
    </div>
  )
}

export default EventDetailPage
