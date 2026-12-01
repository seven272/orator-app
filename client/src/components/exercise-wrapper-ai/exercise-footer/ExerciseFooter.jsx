import styles from './ExerciseFooter.module.css'

const ExerciseFooter = ({ children, className = '' }) => {
  return (
    <div className={`${styles.footer} ${className}`.trim()}>
      {children}
    </div>
  )
}

export default ExerciseFooter
