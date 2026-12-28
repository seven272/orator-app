import React from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { FaFire } from 'react-icons/fa'
import { All_EXERCISES } from '../../../assets/data/exercises/exercises'

import styles from './DailyChallengesBlock.module.css'

const DailyChallengesBlock = () => {
  const navigate = useNavigate()
 

  const { tasks = [], isDemo, status } = useSelector(
    (state) => state.daily || {},
  )

  const safeTasks = Array.isArray(tasks) ? tasks : []
  const task = safeTasks[0]

  const handleGo = (evt) => {
    evt.stopPropagation()
   navigate('/exercises-all')
  }

  const handleCardClick = () => {
    navigate('/exercises-daily')
  }

  // Во время первичной загрузки не показываем подставную карточку
  if (status === 'loading' && safeTasks.length === 0) {
    return (
      <section className={styles.challenges_section}>
        <h2 className={styles.section_title}>
          <FaFire className={styles.title_icon} /> ЗАДАНИЯ ДНЯ
        </h2>
        <div className={styles.status_card}>
          <span className={styles.status_text}>
            Загружаем задания дня...
          </span>
        </div>
      </section>
    )
  }

  // При ошибке загрузки показываем уведомление и кнопку повторного запроса
  if (status === 'failed' && safeTasks.length === 0) {
    return (
      <section className={styles.challenges_section}>
        <h2 className={styles.section_title}>
          <FaFire className={styles.title_icon} /> ЗАДАНИЯ ДНЯ
        </h2>
        <div className={styles.status_card}>
          <span className={styles.error_text}>
            Не удалось загрузить задания дня
          </span>
          <button
            type="button"
            className={styles.retry_btn}
            onClick={handleGo}
          >
            Все тренажеры
          </button>
        </div>
      </section>
    )
  }

  // Если сервер вернул пустой список без ошибки — скрываем блок
  if (!task) return null

  const {
    alias,
    title,
    description,
    reward = 0,
    goal = 1,
    currentValue = 0,
  } = task

  const exerciseConfig = Object.values(All_EXERCISES)
    .flat()
    .find((ex) => ex.alias === alias)
  const iconSrc = exerciseConfig?.icon

  return (
    <section className={styles.challenges_section}>
      <h2 className={styles.section_title}>
        <FaFire className={styles.title_icon} /> ЗАДАНИЯ ДНЯ
      </h2>

      <div
        className={`${styles.card} ${isDemo ? styles.guest_card : ''}`}
        onClick={handleCardClick}
      >
        <div className={styles.content_wrap}>
          <div className={styles.icon_wrapper}>
            {iconSrc && (
              <img
                src={iconSrc}
                alt={title}
                className={styles.icon}
              />
            )}
          </div>

          <div className={styles.content}>
            <span className={styles.task_title}>{title}</span>
            <span className={styles.description}>
              {isDemo
                ? 'Войди в аккаунт, чтобы активировать квест и забрать XP'
                : description}
            </span>
          </div>

          <div className={styles.side_info}>
            <span className={styles.reward}>+{reward} XP</span>
            <span className={styles.progress_label}>
              {isDemo ? '🔒' : `${currentValue}/${goal}`}
            </span>
          </div>
        </div>
        <div className={styles.banner_footer}>
          <span>
            {isDemo
              ? `Доступно ${safeTasks.length} новых задания ежедневно`
              : `Нажми, чтобы посмотреть все ${safeTasks.length} задания`}
          </span>
          <span className={styles.chevron_icon}>›</span>
        </div>
      </div>
    </section>
  )
}

export default DailyChallengesBlock
