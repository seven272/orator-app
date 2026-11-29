const isValidAvatar = (avatar) => {
  if (typeof avatar !== 'string') return false

  const clean = avatar.trim()
  if (!clean) return false

  // Разрешаем: http/https URL или относительные пути /uploads/...
  return (
    /^https?:\/\//.test(clean) ||
    clean.startsWith('/uploads/') ||
    clean.startsWith('/api/static/')
  )
}

export { isValidAvatar }
