import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './MetaphorIdle.module.css'

const MetaphorIdle = ({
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

        {/* Информационный блок сценария "Трудный переводчик" */}
        <div className={styles.idle_box}>
          <span className={styles.idle_text}>
            <strong>Персонаж:</strong> {situationData.situation}
          </span>
          <span className={styles.idle_text}>
            <strong>Термин для перевода:</strong> {situationData.term}
          </span>
          <span className={styles.idle_text}>
            <strong>Кто перед вами:</strong>{' '}
            {situationData.target_audience}
          </span>
          <span className={styles.idle_text}>
            <strong>Жесткое ограничение:</strong>{' '}
            {situationData.constraint}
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
          Начать объяснение
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default MetaphorIdle
