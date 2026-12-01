import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './RhythmTransformerIdle.module.css'

const RhythmTransformerIdle = ({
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

        <div className={styles.idle_box}>
          <span className={styles.idle_text}>
            <strong>Упражнение:</strong> {situationData.title}
          </span>
          <span className={styles.idle_text}>
            <strong>Суть модификации:</strong>{' '}
            {situationData.situation}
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
          Запустить метроном
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default RhythmTransformerIdle
