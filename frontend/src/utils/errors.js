/**
 * Turns an Axios error into a short, user-friendly message.
 */
export function firstErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const response = error?.response

  if (!response) {
    return 'Cannot reach the server. Is the backend running on port 8001?'
  }

  if (response.status === 419) {
    return 'Your session expired. Please refresh the page and try again.'
  }

  if (response.status === 429) {
    return 'Too many attempts. Please wait a moment and try again.'
  }

  const errors = response.data?.errors
  if (errors) {
    const first = Object.values(errors)[0]
    if (Array.isArray(first) && first.length > 0) {
      return first[0]
    }
  }

  return response.data?.message || fallback
}

/**
 * Returns Laravel's { field: [messages] } object so forms can show
 * errors under the right input.
 */
export function validationErrors(error) {
  return error?.response?.data?.errors ?? {}
}
