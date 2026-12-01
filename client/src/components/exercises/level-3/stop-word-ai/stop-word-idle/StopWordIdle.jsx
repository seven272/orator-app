import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './StopWordIdle.module.css'

const StopWordIdle = ({ onRefreshTopic, scenarioData, onStart }) => {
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

        {/* Обертка карточки (центрирование по вашему Правилу №4) */}
        <div className={styles.idle_box}>
          {/* Текст основного задания */}
          <p className={styles.tongue_text_block}>
            {scenarioData.task}
          </p>

          {/* Блок со списками жестких ограничений */}
          <div className={styles.taboo_container}>
            {/* Группа 1: Слова-паразиты */}
            <div className={styles.taboo_section}>
              <span className={styles.focus_label}>
                🛑 Запрещенные паразиты:
              </span>
              <div className={styles.badges_list}>
                {scenarioData.tabooParasites.map((word, index) => (
                  <span key={index} className={styles.parasite_badge}>
                    {word}
                  </span>
                ))}
              </div>
            </div>

            {/* Группа 2: Тематические стоп-слова */}
            <div className={styles.taboo_section}>
              <span className={styles.focus_label}>
                ❌ Тематические стоп-слова:
              </span>
              <div className={styles.badges_list}>
                {scenarioData.tabooThemeWords.map((word, index) => (
                  <span key={index} className={styles.theme_badge}>
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!scenarioData}
          className={styles.start_btn}
        >
          Приступить
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default StopWordIdle
