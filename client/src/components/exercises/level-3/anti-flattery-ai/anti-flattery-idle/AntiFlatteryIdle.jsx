import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './AntiFlatteryIdle.module.css'

const AntiFlatteryIdle = ({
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
            <strong>Ситуация:</strong> {situationData.situation}
          </span>
          <span className={styles.idle_text}>
            <strong>Суть давления:</strong> {situationData.event}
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
          Принять переговоры
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default AntiFlatteryIdle
