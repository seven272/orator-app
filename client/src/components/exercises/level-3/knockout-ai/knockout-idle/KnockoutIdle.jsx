import { GrUpdate } from 'react-icons/gr'

import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './KnockoutIdle.module.css'

const KnockoutIdle = ({
  onRefreshTopic,

  situationData,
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

        {/* Информационный блок комедийного сценария */}
        <div className={styles.idle_box}>
          <span className={styles.idle_text}>
            <strong>Площадка:</strong> {situationData.situation}
          </span>
          <span className={styles.idle_text}>
            <strong>Атмосфера в зале:</strong> {situationData.context}
          </span>
          <span className={styles.idle_text}>
            <strong>Цель хеклера (ИИ):</strong> Будет жестко
            высмеивать: {situationData.heckler_focus}
          </span>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!situationData}
          className={styles.start_btn}
        >
          Выйти на сцену
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default KnockoutIdle
