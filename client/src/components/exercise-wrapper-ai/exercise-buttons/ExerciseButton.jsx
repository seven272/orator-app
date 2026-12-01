import styles from './ExerciseButton.module.css'

const ExerciseButton = ({
  children,
  onClick,
  variant = 'primary', // 'primary' | 'outline' | 'ghost'
  size = 'md', // 'md' | 'sm'
  active = false,
  disabled = false,
  fullWidth = true,
  type = 'button',
  className = '',
  ...props
}) => {
  const buttonClasses = [
    styles.btn,
    styles[variant],
    styles[size],
    active ? styles.active : '',
    fullWidth ? styles.full_width : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

export default ExerciseButton
