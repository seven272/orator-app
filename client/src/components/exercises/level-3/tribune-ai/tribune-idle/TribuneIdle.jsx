import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './TribuneIdle.module.css'

const TribuneIdle = ({ onRefreshTopic, tribuneData, onStart }) => {
  return (
    <div className={styles.screen_idle}>
      <div className={styles.idle_content}>
        <div className={styles.topic_block}>
          <span className={styles.screen_idle_title}>{tribuneData.topic}</span>
          <button
            type="button"
            className={styles.refresh_btn}
            onClick={onRefreshTopic}
          >
            <GrUpdate size={13} />
            <span>Сменить задание</span>
          </button>
        </div>

        <div className={styles.idle_box}>
          <span className={styles.idle_text}>{tribuneData.task}</span>
          {tribuneData.context && (
            <span className={styles.idle_text}>{tribuneData.context}</span>
          )}
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!tribuneData}
          className={styles.start_btn}
        >
          Приступить
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default TribuneIdle
