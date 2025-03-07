import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => {
    if (response.status === 302) {
      console.log('Redirecting to login page')
      window.location.reload()
    }
    return response
  },
  (error) => {
    return Promise.reject(error) // Standard error handling
  },
)

export default api
