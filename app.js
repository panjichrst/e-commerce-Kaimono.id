const express = require('express');
const session = require('express-session');

const app = express();
const port = 3000;

const router = require('./routes');

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use('/uploads', express.static('uploads'));

app.use(
  session({
    secret: 'kaimono-seller-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
  })
);

app.use(router);

app.listen(port, () => {
  console.log(`running on http://localhost:${port}`);
});