import React, { useEffect, useMemo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchDailyTasks } from '../../../redux/slices/dailySlice'
import { ImSpinner10 } from 'react-icons/im'
import { HiSparkles } from 'react-icons/hi2'

import DailyTaskCard from './daily-task-card/DailyTaskCard'
import { All_EXERCISES } from '../../../assets/data/exercises/exercises'
import styles from './DailyTasksList.module.css'

const DailyTasksList = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const authUser = useSelector((state) => state.auth?.user)
  const {
    tasks = [],
    isDemo,
    status,
  } = useSelector((state) => state.daily || {})

  const isGuest = !authUser || isDemo

  // Нормализуем запасные демо-задания, чтобы в DailyTaskCard не было undefined у reward/goal
  const fallbackDemoTasks = useMemo(() => {
    const raw = [
      All_EXERCISES.level1?.[0],
      All_EXERCISES.level2?.[0],
      All_EXERCISES.level3?.[0],
    ].filter(Boolean)

    const rewardsByLevel = [30, 50, 100]

    return raw.map((ex, idx) => ({
      ...ex,
      _id: `demo-${ex.alias}`,
      reward: ex.reward ?? rewardsByLevel[idx] ?? 30,
      goal: ex.goal ?? 1,
      currentValue: 0,
      isCompleted: false,
      locked: idx === 2,
    }))
  }, [])

  useEffect(() => {
    dispatch(fetchDailyTasks())
  }, [dispatch])

  if (status === 'loading' && tasks.length === 0) {
    return (
      <div className={styles.loader}>
        <ImSpinner10 className={styles.loader_icon} />
        <span className={styles.loader_text}>
          Загрузка ежедневных заданий...
        </span>
      </div>
    )
  }

  // Для авторизованного пользователя при сбое загрузки показываем ошибку и повтор
  if (!isGuest && status === 'failed' && tasks.length === 0) {
    return (
      <section className={styles.container}>
        <div className={styles.error_box}>
          <p>Не удалось загрузить ежедневные задания.</p>
          <button
            type="button"
            className={styles.retry_btn}
            onClick={() => dispatch(fetchDailyTasks())}
          >
            Повторить
          </button>
        </div>
      </section>
    )
  }

  const displayedTasks =
    Array.isArray(tasks) && tasks.length > 0
      ? tasks
      : isGuest
        ? fallbackDemoTasks
        : []

  return (
    <section className={styles.container}>
      {isGuest && (
        <div
          className={styles.guest_alert_banner}
          onClick={() => navigate('/auth')}
        >
          <HiSparkles className={styles.guest_alert_icon} />
          <span>
            Ты находишься в демо-режиме. Войди, чтобы выполнять
            задания и копить XP!
          </span>
        </div>
      )}

      <div className={styles.grid}>
        {displayedTasks.length > 0 ? (
          displayedTasks.map((task) => (
            <DailyTaskCard
              key={task._id || task.alias}
              task={task}
            />
          ))
        ) : (
          <p className={styles.empty}>На сегодня заданий пока нет</p>
        )}
      </div>
    </section>
  )
}

export default DailyTasksList
