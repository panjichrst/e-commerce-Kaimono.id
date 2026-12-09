const express = require('express');
const Controller = require('./controllers/controller');
const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));

// 1. Landing Page (gambaran project toko)
app.get('/', Controller.landingPage);

// 2. Auth (Register, Login, Logout)
app.get('/register', Controller.getRegister);
app.post('/register', Controller.postRegister);

app.get('/login', Controller.getLogin);
app.post('/login', Controller.postLogin);

app.get('/logout', Controller.logout);

// 3. Seller Products - Read + Search & Sort (Sequelize Op)
app.get('/seller/products', Controller.sellerProducts);

// 4. Seller Products - Create (CRUD)
app.get('/seller/products/add', Controller.getAddProduct);
app.post('/seller/products/add', Controller.postAddProduct);

// 5. Seller Products - Detail Gabungan / Eager Loading (Products + Categories + Reviews/User/Profile)
app.get('/seller/products/:id', Controller.productDetail);

// 6. Seller Products - Update (CRUD)
app.get('/seller/products/:id/edit', Controller.getEditProduct);
app.post('/seller/products/:id/edit', Controller.postEditProduct);

// 7. Seller Products - Delete (CRUD)
app.get('/seller/products/:id/delete', Controller.deleteProduct);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});