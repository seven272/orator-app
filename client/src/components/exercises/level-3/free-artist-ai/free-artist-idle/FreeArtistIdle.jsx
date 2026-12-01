
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './FreeArtistIdle.module.css'

const PRESETS = [
  'Презентация ИИ-стартапа перед инвесторами',
  'Защита дипломной работы на кафедре',
  'Самопрезентация на собеседовании',
  'Убедительный спич на рабочей летучке',
  'Торжественная речь на юбилее друга',
]

const FreeArtistIdle = ({
  customTopic,
  setCustomTopic,
  onStart,
}) => {
  return (
    <div className={styles.screen_idle}>
      <div className={styles.idle_content}>
        <div className={styles.idle_box}>
          <label className={styles.input_label}>
            Тема вашего выступления:
          </label>
          <textarea
            className={styles.topic_input}
            placeholder="Введите тему, презентацию или тост, который хотите отрепетировать..."
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            maxLength={150}
          />

          <div className={styles.presets_container}>
            <span className={styles.presets_title}>
              Быстрые шаблоны:
            </span>
            <div className={styles.presets_list}>
              {PRESETS.map((preset, index) => (
                <button
                  key={index}
                  className={styles.preset_badge}
                  onClick={() => setCustomTopic(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!customTopic.trim()}
          className={styles.start_btn}
        >
          {' '}
          Взять микрофон
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default FreeArtistIdle
