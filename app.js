const express = require('express');
const app = express();
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
const { categories, frequencies, sorts } = require('./services/habits.service');
Object.assign(app.locals, {
  categories,
  frequencies,
  sorts,
  student: 'Bayan Dauletkyzy',
  studentId: '253527',
});
app.use(
  express.urlencoded({ extended: false }),
  express.json(),
  express.static(__dirname + '/public'),
);
app.use(require('./middlewares/logger'));
app.use('/', require('./routes/pages.routes'));
app.use('/habits', require('./routes/habits.routes'));
app.use('/calculator', require('./routes/calculator.routes'));
app.use('/api', require('./routes/api.routes'));
app.use(require('./middlewares/not-found'));
app.use(require('./middlewares/error-handler'));
module.exports = app;
