import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { FiAlertTriangle, FiRefreshCw, FiHome } from 'react-icons/fi'
import { fetchProfileData } from '../../redux/slices/profileSlice'
import { fetchLiveDuelStats } from '../../redux/slices/liveDuelSlice'
import { fetchGetArchiveCourses } from '../../redux/slices/courseSlice'

import Dashboard from './dashboard/Dashboard'
import DashboardGuestStub from './dashboard-guest-stub/DashboardGuestStub'
import styles from './DashboardPage.module.css'

const DashboardPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { user: authUser, isLoading: authLoading } = useSelector(
    (state) => state.auth,
  )

  const {
    user,
    skills,
    weakPoint,
    recentActivity,
    totalExercises,
    loading: profileLoading,
    error: profileError,
  } = useSelector((state) => state.profile)

  const { speakerProgress } = useSelector((state) => state.rank)

  const {
    duelStats,
    statsLoading: duelLoading,
    statsError: duelError,
  } = useSelector((state) => state.liveDuel)

  const { archives } = useSelector((state) => state.course)

  useEffect(() => {
    if (authUser) {
      dispatch(fetchProfileData())
      dispatch(fetchLiveDuelStats())
      dispatch(fetchGetArchiveCourses())
    }
  }, [dispatch, authUser])

  const handleRetry = () => {
    if (authUser) {
      dispatch(fetchProfileData())
      dispatch(fetchLiveDuelStats())
      dispatch(fetchGetArchiveCourses())
    }
  }

  if (authLoading || (authUser && (profileLoading || duelLoading))) {
    return (
      <div className={styles.page_loader}>
        <div className={styles.spinner}></div>
        <p>Загрузка профиля оратора...</p>
      </div>
    )
  }

  if (!authUser) {
    return <DashboardGuestStub />
  }

  const currentError = profileError || duelError
  if (currentError) {
    const errorMessage =
      typeof currentError === 'string'
        ? currentError
        : currentError?.message || 'Временный сбой соединения с сервером'

    return (
      <div className={styles.page_error_wrapper}>
        <div className={styles.error_card}>
          <div className={styles.error_icon_badge}>
            <FiAlertTriangle className={styles.error_icon} />
          </div>
          <h3 className={styles.error_title}>
            Не удалось загрузить статистику
          </h3>
          <p className={styles.error_details}>{errorMessage}</p>
          <p className={styles.error_hint}>
            Попробуйте обновить данные или перейдите на главную
            страницу, чтобы продолжить тренировки.
          </p>

          <div className={styles.error_actions}>
            <button
              type="button"
              className={styles.retry_btn}
              onClick={handleRetry}
            >
              <FiRefreshCw size={15} />
              <span>Повторить</span>
            </button>
            <button
              type="button"
              className={styles.home_btn}
              onClick={() => navigate('/')}
            >
              <FiHome size={15} />
              <span>На главную</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Dashboard
      user={user}
      skills={skills}
      weakPoint={weakPoint}
      recentActivity={recentActivity}
      totalExercises={totalExercises}
      speakerProgress={speakerProgress}
      duelStats={duelStats}
      archiveCourses={archives}
    />
  )
}

export default DashboardPage
