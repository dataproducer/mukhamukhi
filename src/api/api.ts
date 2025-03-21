import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => {
    console.log('api success')
    if (response.status === 302) {
      console.log('Redirecting to login page')
      window.location.reload()
    }
    return response
  },
  (error) => {
    console.log('api error', error)
    return Promise.reject(error) // Standard error handling
  },
)

export default api
