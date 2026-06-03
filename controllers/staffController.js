'use strict';

const Account = require('../models/Account');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');

function getCart(req) {
  return new Cart(req.session.cart || {});
}

function renderDashboard(req, res, viewData = {}) {
  const cart = getCart(req);
  const products = Product.getAll();
  const customers = Account.getAll().filter(account => (account.role || 'customer') === 'customer');

  res.render('staff-dashboard', {
    products,
    customers,
    orders: Order.getAll().slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    cartCount: cart.count,
    productForm: {},
    orderForm: {},
    ...viewData,
  });
}

function productFormFromBody(body) {
  return {
    name: body.name,
    price: body.price,
    image: body.image,
    category: body.category,
    type: body.type,
    badge: body.badge,
    desc: body.desc,
  };
}

function buildStaffOrder(body) {
  const cart = new Cart();
  Product.getAll().forEach(product => {
    const qty = Number(body[`qty_${product.id}`] || 0);
    if (Number.isInteger(qty) && qty > 0) {
      cart.add(product, qty);
    }
  });

  if (cart.count === 0) {
    throw new Error('Please choose at least one product.');
  }

  const email = String(body.customerEmail || '').trim().toLowerCase();
  const name = String(body.customerName || '').trim();
  const address = String(body.customerAddress || '').trim();
  if (!email || !name || !address) {
    throw new Error('Customer name, email and address are required.');
  }

  const customer = Account.findByEmail(email);
  return {
    id: 'STAFF-ORD-' + Date.now(),
    userId: customer ? customer.id : null,
    email,
    items: cart.lines,
    subtotal: cart.subtotal,
    tax: cart.tax,
    total: cart.total,
    name,
    address,
    placedAt: new Date().toLocaleString('vi-VN'),
    createdByStaffId: body.staffId,
    source: 'staff',
  };
}

exports.showDashboard = (req, res) => {
  renderDashboard(req, res, {
    successMessage: req.query.success === '1' ? 'Staff action completed.' : null,
  });
};

exports.createProduct = (req, res) => {
  try {
    Product.add(productFormFromBody(req.body));
    res.redirect('/staff?success=1');
  } catch (err) {
    renderDashboard(req, res, {
      productError: err.message,
      productForm: productFormFromBody(req.body),
    });
  }
};

exports.showEditProduct = (req, res) => {
  const product = Product.getById(req.params.id);
  if (!product) return res.status(404).send('Product not found');

  const cart = getCart(req);
  res.render('staff-product-edit', {
    product,
    cartCount: cart.count,
  });
};

exports.updateProduct = (req, res) => {
  try {
    Product.update(req.params.id, productFormFromBody(req.body));
    res.redirect('/staff?success=1');
  } catch (err) {
    const cart = getCart(req);
    res.status(err.message === 'Product not found.' ? 404 : 200).render('staff-product-edit', {
      product: { id: req.params.id, ...productFormFromBody(req.body) },
      error: err.message,
      cartCount: cart.count,
    });
  }
};

exports.deleteProduct = (req, res) => {
  try {
    Product.remove(req.params.id);
    res.redirect('/staff?success=1');
  } catch (err) {
    res.status(404).send(err.message);
  }
};

exports.createOrderForCustomer = (req, res) => {
  try {
    const order = buildStaffOrder({
      ...req.body,
      staffId: req.session.user.id,
    });
    Order.add(order);
    res.redirect('/staff?success=1');
  } catch (err) {
    renderDashboard(req, res, {
      orderError: err.message,
      orderForm: req.body,
    });
  }
};
