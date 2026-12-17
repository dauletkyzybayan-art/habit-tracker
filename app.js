const express = require('express');
const service = require('./services/habits.service');
const app = express();

// Values shared by all EJS pages.
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
app.locals.categories = service.categories;
app.locals.frequencies = service.frequencies;
app.locals.student = 'Bayan Dauletkyzy';
app.locals.studentId = '253527';

// Read forms and JSON. Serve CSS directly from public.
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(__dirname + '/public'));
app.use(require('./middlewares/logger'));

// Each router handles its own URL prefix.
app.use('/', require('./routes/pages.routes'));
app.use('/habits', require('./routes/habits.routes'));
app.use('/calculator', require('./routes/calculator.routes'));
app.use('/api', require('./routes/api.routes'));

// Only unmatched requests and errors reach these handlers.
app.use(require('./middlewares/not-found'));
app.use(require('./middlewares/error-handler'));

module.exports = app;
