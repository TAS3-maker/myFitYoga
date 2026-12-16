const kind = value => (Array.isArray(value) ? 'list' : value === null ? 'null' : typeof value)

/**
 * Checks edited content against the shape of the built-in content, so that a bad
 * save can never break a live page. Returns a message, or null when it is fine.
 */
export function findProblem(template, value, path = 'Content') {
  if (kind(template) !== kind(value)) return `${path} should be ${kind(template)}, not ${kind(value)}.`
  if (typeof value === 'string') {
    if (value.length > 5000) return `${path} is too long.`
    if (/^\s*(javascript|data|vbscript):/i.test(value)) return `${path} has a link type that is not allowed.`
    return null
  }
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? null : `${path} must be zero or more.`
  if (Array.isArray(value)) {
    if (value.length > 100) return `${path} has too many items.`
    if (!template.length) return value.length ? findListProblem(value[0], value, path) : null
    return findListProblem(template[0], value, path)
  }
  if (kind(value) === 'object') {
    for (const key of Object.keys(template)) {
      if (!(key in value)) return `${path} → ${key} is missing.`
      const problem = findProblem(template[key], value[key], `${path} → ${key}`)
      if (problem) return problem
    }
    const extra = Object.keys(value).find(key => !(key in template))
    if (extra) return `${path} → ${extra} is not a known field.`
  }
  return null
}

function findListProblem(template, list, path) {
  for (const [index, item] of list.entries()) {
    const problem = findProblem(template, item, `${path} → item ${index + 1}`)
    if (problem) return problem
  }
  return null
}
