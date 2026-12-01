import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './RadioHostIdle.module.css'

const RadioHostIdle = ({ onRefreshTopic, radioData, onStart }) => {
  return (
    <div className={styles.screen_idle}>
      <div className={styles.idle_content}>
        <div className={styles.topic_block}>
          <span className={styles.screen_idle_title}>
            Шоу: {radioData.topic}
          </span>
          <button
            type="button"
            className={styles.refresh_btn}
            onClick={onRefreshTopic}
          >
            <GrUpdate size={13} className={styles.refresh_icon} />
            <span>Сменить задание</span>
          </button>
        </div>

        <div className={styles.idle_box}>
          <div className={styles.focus_sounds_container}>
            <span className={styles.focus_label}>
              Формат: Эфирный перерыв
            </span>
            <div className={styles.badges_list}>
              <span className={styles.sound_badge}>Импровизация</span>
              <span className={styles.sound_badge}>Без пауз</span>
            </div>
          </div>

          <div className={styles.radio_task_container}>
            <div className={styles.radio_task_item}>
              <span className={styles.radio_task_label}>
                ☀️ 1. Сводка погоды:
              </span>
              <p className={styles.radio_task_text}>
                {radioData.weather}
              </p>
            </div>

            <div className={styles.radio_task_item}>
              <span className={styles.radio_task_label}>
                💡 2. Интересный факт:
              </span>
              <p className={styles.radio_task_text}>
                {radioData.funnyFact}
              </p>
            </div>

            <div className={styles.radio_task_item}>
              <span className={styles.radio_task_label}>
                🎵 3. Подводка к треку:
              </span>
              <p className={styles.radio_task_text}>
                В финале плавно перейдите на:{' '}
                <span className={styles.song_highlight}>
                  «{radioData.songTransition}»
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!radioData}
          className={styles.start_btn}
        >
          Выйти в прямой эфир
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default RadioHostIdle
