import 'dotenv/config'
import { config } from './config/env'
import app from './app'

const server = app.listen(config.PORT, () => {
    console.log(`🚀 Server running on port ${config.PORT} [${config.NODE_ENV}]`)
})

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err)
    process.exit(1)
})

process.on('unhandledRejection', (reason) => {
    console.error('UNHANDLED REJECTION:', reason)
    server.close(() => process.exit(1))
})
