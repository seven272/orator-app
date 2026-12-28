import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FaFire } from 'react-icons/fa'
import { message } from 'antd'
import { useNavigate } from 'react-router-dom'

import {
  fetchChallenges,
  fetchSubmitChallengeReport,
  resetChallengesState,
} from '../../../redux/slices/challengeSlice'
import ChallengeCard from './challenge-card/ChallengeCard'
import styles from './Challenges.module.css'

const Challenges = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { user } = useSelector((state) => state.auth)
  const isAuthenticated = !!user

  const {
    list: challenges,
    status,
    submitStatus,
  } = useSelector((state) => state.challenge)

  useEffect(() => {
    dispatch(fetchChallenges())
    return () => {
      dispatch(resetChallengesState())
    }
  }, [dispatch])


  const handleSubmitReport = async (challengeId, textReport) => {
    try {
      await dispatch(
        fetchSubmitChallengeReport({ challengeId, textReport }),
      ).unwrap()
      message.success('Отчет успешно отправлен')
      return true
    } catch (err) {
      message.error(err?.message || err || 'Ошибка отправки отчета')
      return false
    }
  }

  const safeChallenges = Array.isArray(challenges) ? challenges : []

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>
        <FaFire className={styles.title_icon} />
        Испытания в бою
      </h2>
      <p className={styles.subtitle}>
        Закрепи полученные навыки в реальной жизни и получи награду
      </p>

      {status === 'loading' && (
        <div className={styles.loader}>
          Загрузка испытаний реального мира...
        </div>
      )}

      {status === 'failed' && (
        <div className={styles.error_box}>
          <p className={styles.error_text}>
            {
              'Не удалось загрузить испытания. Попрубуйте еще раз или посетите пока главную страницу.'
            }
          </p>
          <div className={styles.error_actions}>
            <button
              type="button"
              className={styles.retry_btn}
              onClick={() => dispatch(fetchChallenges())}
            >
              Повторить
            </button>
            <button
              type="button"
              className={styles.back_btn}
              onClick={() => navigate('/')}
            >
              На главную
            </button>
          </div>
        </div>
      )}

      {status === 'succeeded' && safeChallenges.length === 0 && (
        <div className={styles.empty_box}>
          Активных испытаний пока нет. Загляните чуть позже!
        </div>
      )}

      {status === 'succeeded' && safeChallenges.length > 0 && (
        <div className={styles.list}>
          {safeChallenges.map((ch) => (
            <ChallengeCard
              key={ch.id || ch._id}
              challenge={ch}
              isAuthenticated={isAuthenticated}
              onSubmitReport={handleSubmitReport}
              submitStatus={submitStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Challenges
