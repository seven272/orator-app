import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './PitchIdle.module.css'

const PitchIdle = ({
  onRefreshTopic,
  subjectData,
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
            <strong>Предмет для продажи:</strong>{' '}
            {subjectData.situation}
          </span>
          <span className={styles.idle_text}>
            <strong>Бизнес-легенда:</strong> {subjectData.legend}
          </span>
        </div>
      </div>
     
      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!subjectData}
          className={styles.start_btn}
        >
          Начать диалог
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default PitchIdle
