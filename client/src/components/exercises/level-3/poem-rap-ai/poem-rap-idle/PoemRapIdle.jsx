import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './PoemRapIdle.module.css' // Стили в точности повторяют логику и нейминг PoemTongueIdle

const PoemRapIdle = ({
  onRefreshTopic,

  rapData,
  onStart,
}) => {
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

        {/* Обертка карточки (display: block, text-align: center и полупрозрачный синий фон из Трибуны) */}
        <div className={styles.idle_box}>
          {/* Вывод ориентиров для читки и флоу */}
          <div className={styles.focus_sounds_container}>
            <span className={styles.focus_label}>
              Ориентиры флоу:
            </span>
            <div className={styles.badges_list}>
              {rapData.rhythmAnchors.map((anchor, index) => (
                <span key={index} className={styles.sound_badge}>
                  {anchor}
                </span>
              ))}
            </div>
          </div>

          {/* Текст стихотворения для рэп-читки */}
          <p className={styles.tongue_text_block}>
            {rapData.textToRead}
          </p>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!rapData}
          className={styles.start_btn}
        >
          Приступить
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default PoemRapIdle
