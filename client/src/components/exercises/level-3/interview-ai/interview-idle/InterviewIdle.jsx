import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './InterviewIdle.module.css'

const InterviewIdle = ({
  onRefreshTopic,
  interviewData,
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
            <strong>Ваша роль:</strong> {interviewData.role}
          </span>
          <span className={styles.idle_text}>
            {interviewData.context}
          </span>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!interviewData}
          className={styles.start_btn}
        >
          Начать интервью
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default InterviewIdle
