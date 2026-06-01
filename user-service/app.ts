const express = require('express') // Import Express framework
require('dotenv').config({ path: './.env' }) // Load environment variables from .env file
const path = require('path') // Import path module for handling file paths
const cors = require('cors') // Import CORS middleware to enable Cross-Origin Resource Sharing
const middleware = require('i18next-http-middleware') // Import i18next middleware for internationalization
const app = express() // Create an instance of the Express application
const bodyParser = require('body-parser')



app.use(cors())
/* Registered routes here */
require('./routes')(app)
app.use(bodyParser.urlencoded({ extended: true, limit: '50MB' }))
app.use(bodyParser.json({ limit: '50MB' }))


// Server listens to given port
app.listen(process.env.APPLICATION_PORT, (res, err) => {
	if (err) {
		onError(err)
	}
	console.info('Environment: ' + process.env.APPLICATION_ENV)
	console.info('Application is running on the port:' + process.env.APPLICATION_PORT)
})
