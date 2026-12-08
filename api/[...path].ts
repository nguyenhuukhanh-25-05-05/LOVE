import express from 'express'
import apiRouter from '../src/server/routes.js'

const app = express()
app.disable('x-powered-by')
app.set('query parser', 'simple')
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'private, no-store')
  next()
}, express.json({ limit: '2mb' }), apiRouter)
app.use((_req, res) => res.status(404).json({ message: 'Không tìm thấy API' }))
app.use((error: { status?: number }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) return next(error)
  if (error.status === 400) return res.status(400).json({ message: 'Dữ liệu gửi lên không hợp lệ' })
  if (error.status === 413) return res.status(413).json({ message: 'Dữ liệu gửi lên vượt quá dung lượng cho phép' })
  console.error('API request failed:', error)
  res.status(500).json({ message: 'Máy chủ xử lý yêu cầu không thành công' })
})

export default app
