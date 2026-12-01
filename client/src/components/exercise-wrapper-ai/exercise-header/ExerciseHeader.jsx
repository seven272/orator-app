import styles from './ExerciseHeader.module.css'

const ExerciseHeader = ({
  progress,
  progressText,
  children,
  className = '',
}) => {
  const hasProgress = typeof progress === 'number'

  return (
    <div className={`${styles.header} ${className}`.trim()}>
      {hasProgress && (
        <div className={styles.progress_container}>
          {progressText && (
            <div className={styles.progress_text}>{progressText}</div>
          )}
          <div className={styles.progress_bar_bg}>
            <div
              className={styles.progress_bar_fill}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}
      {children}
    </div>
  )
}

export default ExerciseHeader
