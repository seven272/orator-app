import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './DebateIdle.module.css'

const DebateIdle = ({
  onRefreshTopic,
  topicData,
  userPosition,
  onPositionSelect,
  onStartDebate,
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

        {/* Блок с темой дебатов */}
        <div className={styles.topic_box}>
          <span className={styles.idle_subtitle}>Тема дебатов</span>
          <p className={styles.idle_topic}>{topicData.topic}</p>
        </div>

        {/* Блок выбора позиции */}
        <div className={styles.position_box}>
          <span className={styles.idle_subtitle}>Определите позицию</span>
          <div className={styles.pos_btns}>
            {topicData.position.map((pos) => (
              <ExerciseButton
                key={pos}
                variant="outline"
                size="sm"
                fullWidth={false}
                active={userPosition === pos}
                onClick={() => onPositionSelect(pos)}
                className={styles.pos_btn}
              >
                {pos}
              </ExerciseButton>
            ))}
          </div>
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStartDebate}
          disabled={!userPosition}
          className={styles.start_btn}
        >
          Начать диалог
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default DebateIdle
