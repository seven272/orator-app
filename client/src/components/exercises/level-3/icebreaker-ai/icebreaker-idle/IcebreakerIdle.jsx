import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './IcebreakerIdle.module.css'

const IcebreakerIdle = ({
  onRefreshTopic,
  situationData,
  onStart,
}) => {
  return (

    <div className={styles.screen_idle}>
     {/* копируем отсюда */}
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
          <p className={styles.idle_text}>
            <strong>Контекст:</strong> {situationData.category}
          </p>
          <p className={styles.idle_text}>
            <strong>Ваша роль:</strong> {situationData.role}
          </p>
          <p className={styles.idle_text}>
            <strong>Ваш собеседник:</strong> {situationData.target}
          </p>
          {situationData.context && (
            <p className={styles.idle_context}>{situationData.context}</p>
          )}
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!situationData}
          className={styles.start_btn}
        >
          Начать диалог
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default IcebreakerIdle
