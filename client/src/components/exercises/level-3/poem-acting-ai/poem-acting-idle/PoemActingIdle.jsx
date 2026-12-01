import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import { GrUpdate } from 'react-icons/gr'

import styles from './PoemActingIdle.module.css'

const PoemActingIdle = ({ onRefreshTopic, actingData, onStart }) => {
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

        {/* Центральный блок контента по Правилу №4 (display: block, text-align: center) */}
        <div className={styles.idle_box}>
          {/* Бейдж заданной актерской роли */}
          <div className={styles.role_badge_container}>
            <span className={styles.idle_subtitle}>Ваша роль:</span>
            <span className={styles.role_badge}>
              {actingData.actingRole}
            </span>
          </div>

          {/* Текстовые инструкции по отыгрышу */}
          <p className={styles.idle_text}>
            {actingData.instructions}
          </p>

          {/* Текст стихотворения, который нужно будет прочитать */}
          <p className={styles.poem_preview_text}>
            «{actingData.poemText}»
          </p>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!actingData}
          className={styles.start_btn}
        >
          Приступить
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default PoemActingIdle
