import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './NesmeyanaIdle.module.css'

const NesmeyanaIdle = ({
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
            <strong>Слушатель:</strong> {situationData.character}
          </span>
          <span className={styles.idle_text}>
            <strong>Обстановка:</strong> {situationData.context}
          </span>

          <div className={styles.joke_preview_box}>
            <span className={styles.joke_preview_title}>
              Текст анекдота для чтения:
            </span>
            <p className={styles.joke_preview_text}>
              {situationData.joke_body}
            </p>
          </div>

          <div className={styles.concepts_wrapper}>
            <div className={styles.concept_item}>
              <span className={styles.concept_label}>
                Фокус внимания ИИ
              </span>
              <span className={styles.concept_name}>
                {situationData.criteria_focus}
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

export default NesmeyanaIdle
