import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './AssociationMasterIdle.module.css'

const AssociationMasterIdle = ({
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
          <strong>Парадокс:</strong> {situationData.situation}
        </span>
        
        <div className={styles.concepts_wrapper}>
          <div className={styles.concept_item}>
            <span className={styles.concept_label}>Понятие А</span>
            <span className={styles.concept_name}>{situationData.concept_A}</span>
          </div>
          <div className={styles.concepts_divider}>➔</div>
          <div className={styles.concept_item}>
            <span className={styles.concept_label}>Понятие Б</span>
            <span className={styles.concept_name}>{situationData.concept_B}</span>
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
          Построить мост
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default AssociationMasterIdle
