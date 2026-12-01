import { useState } from 'react'
import { GrUpdate } from 'react-icons/gr'
import ExerciseFooter from '../../../../exercise-wrapper-ai/exercise-footer/ExerciseFooter'
import ExerciseButton from '../../../../exercise-wrapper-ai/exercise-buttons/ExerciseButton'
import styles from './HistoricalIdle.module.css'

const HistoricalIdle = ({ onRefreshTopic, scenarioData, onStart }) => {
  const [activeTab, setActiveTab] = useState('task') // 'task' или 'master'

  return (
    <div className={styles.screen_idle}>
      <div className={styles.idle_content}>
        <div className={styles.topic_block}>
          <span className={styles.screen_idle_title}>
            {scenarioData.topic}
          </span>
          <button
            type="button"
            className={styles.refresh_btn}
            onClick={onRefreshTopic}
          >
            <GrUpdate size={13} className={styles.refresh_icon} />
            <span>Сменить задание</span>
          </button>
        </div>

        {/* Интерактивные табы для глубокого ознакомления перед речью */}
        <div className={styles.tab_container}>
          <button
            type="button"
            className={`${styles.tab_btn} ${activeTab === 'task' ? styles.tab_active : ''}`}
            onClick={() => setActiveTab('task')}
          >
            🎯 Твое задание
          </button>
          <button
            type="button"
            className={`${styles.tab_btn} ${activeTab === 'master' ? styles.tab_active : ''}`}
            onClick={() => setActiveTab('master')}
          >
            🏛️ Стиль мастера: {scenarioData.orator}
          </button>
        </div>

        <div className={styles.idle_box}>
          {activeTab === 'task' ? (
            <>
              <p className={styles.context_badge}>Бытовая ситуация:</p>
              <span className={styles.idle_text_context}>
                {scenarioData.context}
              </span>
              <p className={styles.task_badge}>Что нужно сделать:</p>
              <span className={styles.idle_text_task}>
                {scenarioData.task}
              </span>
            </>
          ) : (
            <>
              <p className={styles.master_badge}>
                Исторический прототип: {scenarioData.orator}
              </p>
              <span className={styles.idle_text_master}>
                Этот тренажер основан на великих выступлениях, которые
                изменили мир. Твоя задача — перенять скелет и дух
                оригинальной речи. Обрати внимание на ключевые приемы,
                которые ожидает услышать ИИ-судья.
              </span>
              <p className={styles.hints_badge}>
                Рекомендуемые приемы и подсказки:
              </p>
              <div className={styles.hints_list}>
                {scenarioData.hints?.map((hint, idx) => (
                  <span key={idx} className={styles.hint_item}>
                    • {hint}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <ExerciseFooter>
        <ExerciseButton
          variant="primary"
          onClick={onStart}
          disabled={!scenarioData}
          className={styles.start_btn}
        >
          Приступить к батлу
        </ExerciseButton>
      </ExerciseFooter>
    </div>
  )
}

export default HistoricalIdle
