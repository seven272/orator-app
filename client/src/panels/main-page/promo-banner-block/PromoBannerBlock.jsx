import React, { useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'

import { All_EXERCISES } from '../../../assets/data/exercises/exercises'
import { fetchFeedEvents } from '../../../redux/slices/feedSlice'
import { formatFeedEvent } from '../../../utils/feedEventFormatter'
import styles from './PromoBannerBlock.module.css'
import birdImage from '../../../assets/images/design/3d_bird.png'

const PromoBannerBlock = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { events, status } = useSelector((state) => state.feed)
  const lastEvent = events?.[0] || null

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchFeedEvents())
    }
  }, [dispatch, status])

  const randomExercise = useMemo(() => {
    const level1Exercises = All_EXERCISES?.level1 || []
    if (level1Exercises.length === 0) return null

    const randomIndex = Math.floor(
      Math.random() * level1Exercises.length,
    )
    return level1Exercises[randomIndex]
  }, [])

  const shortNewsText = useMemo(
    () => formatFeedEvent(lastEvent)?.shortText || null,
    [lastEvent],
  )

  if (!randomExercise) return null

  const { alias, title, description, icon, skill } = randomExercise

  const handleStartExercise = () => {
    if (alias) {
      navigate(`/exercise/${alias}`)
    }
  }

  const handleNewsClick = (evt) => {
    evt.stopPropagation()
    navigate('/community', { state: { defaultTab: 'feed' } })
  }

  return (
    <section
      className={styles.banner_card}
      onClick={handleStartExercise}
      role="button"
      tabIndex={0}
    >
      <div className={styles.main_row}>
        <div className={styles.content_side} id="click">
          <div className={styles.tag_row}>
            <span className={styles.tag}>
              ⚡ ГОВОРИКС РЕКОМЕНДУЕТ&nbsp;•
              {skill && (
                <span className={styles.skill_highlight}>
                  {' '}
                  ПРОКАЧКА: {skill.toUpperCase()}
                </span>
              )}
            </span>
          </div>

          <div className={styles.exercise_row}>
            {icon && (
              <img
                src={icon}
                alt=""
                className={styles.exercise_icon}
              />
            )}
            <h3 className={styles.title}>{title}</h3>
          </div>

          <p className={styles.description}>{description}</p>

          <div className={styles.action_link}>
            Начать практику <span className={styles.arrow}>→</span>
          </div>
        </div>

        <div className={styles.image_side}>
          <img
            src={birdImage}
            alt="GovoriX Mascot"
            className={styles.mascot_img}
          />
        </div>
      </div>

      {shortNewsText && (
        <div
          className={styles.pulse_line}
          onClick={handleNewsClick}
          title="Посмотреть всю ленту активности"
        >
          <span className={styles.pulse_dot} />
          <span className={styles.pulse_text}>{shortNewsText}</span>
          <span className={styles.pulse_arrow}>→</span>
        </div>
      )}
    </section>
  )
}

export default PromoBannerBlock
