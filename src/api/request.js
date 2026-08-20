import axios from 'axios'
import { mockAdapter } from '../mock/mockData'

const service = axios.create({
  baseURL: '',
  timeout: 3000,
  adapter: mockAdapter
})

service.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body?.code !== 200) {
      return Promise.reject(new Error(body?.msg || '请求失败'))
    }
    return body.data
  },
  (error) => Promise.reject(error)
)

export default service

