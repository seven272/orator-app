import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'

import styles from './BargainIdle.module.css'

const BargainIdle = ({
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
          <strong>Предмет торга:</strong> {situationData.item}
        </span>
        <span className={styles.idle_text}>
          <strong>Начальная цена:</strong> {Number(situationData.initial_price).toLocaleString()} ₽
        </span>
        <span className={styles.idle_text}>
          <strong>Позиция продавца:</strong> {situationData.seller_focus}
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
          Начать переговоры
        </ExerciseButton>
      </ExerciseFooter>
 
    </div>
  )
}

export default BargainIdle

