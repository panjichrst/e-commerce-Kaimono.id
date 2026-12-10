const express = require('express');
const session = require('express-session');
const Controller = require('./controllers/controller');
const { isSeller, redirectIfAuthenticated } = require('./middlewares/auth');

const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    secret: 'kaimono-seller-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
  })
);


app.get('/', Controller.landingPage);

app.get('/register', redirectIfAuthenticated, Controller.getRegister);
app.post('/register', redirectIfAuthenticated, Controller.postRegister);

app.get('/login', redirectIfAuthenticated, Controller.getLogin);
app.post('/login', redirectIfAuthenticated, Controller.postLogin);

app.get('/logout', Controller.logout);


app.get('/seller/products', isSeller, Controller.sellerProducts);


app.get('/seller/products/add', isSeller, Controller.getAddProduct);
app.post('/seller/products/add', isSeller, Controller.postAddProduct);


app.get('/seller/products/:id', isSeller, Controller.productDetail);


app.get('/seller/products/:id/edit', isSeller, Controller.getEditProduct);
app.post('/seller/products/:id/edit', isSeller, Controller.postEditProduct);


app.get('/seller/products/:id/delete', isSeller, Controller.deleteProduct);


app.listen(port, () => {
  console.log(`running on http://localhost:${port}`);
});