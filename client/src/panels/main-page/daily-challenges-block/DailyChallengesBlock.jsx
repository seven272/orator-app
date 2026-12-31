import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { FaFire, FaLock } from 'react-icons/fa'
import { All_EXERCISES } from '../../../assets/data/exercises/exercises'
import { fetchDailyTasks } from '../../../redux/slices/dailySlice'

import styles from './DailyChallengesBlock.module.css'

const DailyChallengesBlock = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const authUser = useSelector((state) => state.auth?.user)
  const { tasks = [], isDemo, status } = useSelector(
    (state) => state.daily || {},
  )

  const isGuest = !authUser || isDemo
  const safeTasks = Array.isArray(tasks) ? tasks : []
  const task = safeTasks[0]

  // 1. Единый аккуратный блок для гостей (и с сайта, и из ВК) — без фейковых карточек и ошибок
  if (isGuest) {
    return (
      <section className={styles.challenges_section}>
        <h2 className={styles.section_title}>
          <FaFire className={styles.title_icon} /> ЗАДАНИЯ ДНЯ
        </h2>

        <div
          className={`${styles.card} ${styles.guest_card}`}
          onClick={() => navigate('/exercises-daily')}
        >
          <div className={styles.content_wrap}>
            <div className={styles.icon_wrapper}>
              <FaLock className={styles.guest_lock_icon} />
            </div>

            <div className={styles.content}>
              <span className={styles.task_title}>
                3 ежедневных задания с наградами
              </span>
              <span className={styles.description}>
                Войдите в аккаунт, чтобы открывать квесты дня,
                зарабатывать XP и забирать недельный суперприз
              </span>
            </div>
          </div>

          <div className={styles.banner_footer}>
            <span>Посмотреть задания и войти</span>
            <span className={styles.chevron_icon}>›</span>
          </div>
        </div>
      </section>
    )
  }

  // 2. Состояние загрузки для авторизованного пользователя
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

  // 3. Состояние ошибки для авторизованного пользователя с кнопкой повтора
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
            onClick={(e) => {
              e.stopPropagation()
              dispatch(fetchDailyTasks())
            }}
          >
            Повторить
          </button>
        </div>
      </section>
    )
  }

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
        className={styles.card}
        onClick={() => navigate('/exercises-daily')}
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
            <span className={styles.description}>{description}</span>
          </div>

          <div className={styles.side_info}>
            <span className={styles.reward}>+{reward} XP</span>
            <span className={styles.progress_label}>
              {`${currentValue}/${goal}`}
            </span>
          </div>
        </div>
        <div className={styles.banner_footer}>
          <span>
            Нажми, чтобы посмотреть все {safeTasks.length} задания
          </span>
          <span className={styles.chevron_icon}>›</span>
        </div>
      </div>
    </section>
  )
}

export default DailyChallengesBlock
