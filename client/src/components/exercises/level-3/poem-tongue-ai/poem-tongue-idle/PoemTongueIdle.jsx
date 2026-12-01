import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './PoemTongueIdle.module.css'

const PoemTongueIdle = ({ onRefreshTopic, tongueData, onStart }) => {
  return (
    <div className={styles.screen_idle}>
      <div className={styles.idle_content}>
        <button
          type="button"
          className={styles.refresh_btn}
          onClick={onRefreshTopic}
        >
          <GrUpdate size={13} className={styles.refresh_icon} />
          <span>Сменить задание</span>
        </button>

        {/* Обертка карточки сценария (центрирование через display: block и text-align: center в CSS) */}
        <div className={styles.idle_box}>
          {/* Вывод фокусных звуков раунда */}
          <div className={styles.focus_sounds_container}>
            <span className={styles.focus_label}>
              Фокусные звуки:
            </span>
            <div className={styles.badges_list}>
              {tongueData.focusSounds.map((sound, index) => (
                <span key={index} className={styles.sound_badge}>
                  {sound}
                </span>
              ))}
            </div>
          </div>

          {/* Целевой текст скороговорки для чтения с листа */}
          <p className={styles.tongue_text_block}>
            {tongueData.textToRead}
          </p>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!tongueData}
          className={styles.start_btn}
        >
          Приступить
        </ExerciseButton>
      </ExerciseFooter>

      {/* Футер с кнопкой запуска записи */}
    </div>
  )
}

export default PoemTongueIdle
