import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './ToastCriticIdle.module.css'

const ToastCriticIdle = ({ onRefreshTopic, situationData, onStart }) => {
  return (
    <div className={styles.screen_idle}>
      <div className={styles.idle_content}>
        <button
          type="button"
          className={styles.refresh_btn}
          onClick={onRefreshTopic}
        >
          <GrUpdate size={13} className={styles.refresh_icon} />
          <span>Сменить инфоповод</span>
        </button>

        <div className={styles.idle_box}>
          <p className={styles.idle_text}>
            <strong>Повод:</strong> {situationData.situation}
          </p>
          <p className={styles.idle_text}>
            <strong>Детали:</strong> {situationData.event}
          </p>

          {/* Контейнер обязательной схемы тоста */}
          <div className={styles.concepts_wrapper}>
            <div className={styles.concept_item}>
              <span className={styles.concept_label}>
                Обязательная композиция
              </span>
              <span className={styles.concept_name}>
                {situationData.schema}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!situationData}
          className={styles.start_btn}
        >
          Взять микрофон
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default ToastCriticIdle
