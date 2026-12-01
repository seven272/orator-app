import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './RandomWordIdle.module.css'

const RandomWordIdle = ({
  onRefreshTopic,
  scenarioData,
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
            <strong>Слово из шляпы:</strong> {scenarioData.secretWord}
          </span>

          <span className={styles.idle_text}>
            {scenarioData.task}
          </span>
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

export default RandomWordIdle
