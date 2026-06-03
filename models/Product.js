'use strict';

const fs = require('fs');
const path = require('path');
const Category = require('./Category');

const productsFile = path.join(__dirname, '..', 'data', 'products.json');
const types = require('../data/types.json');

function readProducts() {
  try {
    const raw = fs.readFileSync(productsFile, 'utf8');
    const products = raw ? JSON.parse(raw) : [];
    return Array.isArray(products) ? products : [];
  } catch (_) {
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
}

function normalizeProductFields(fields) {
  const name = String(fields.name || '').trim();
  const price = Number(fields.price);
  const image = String(fields.image || '').trim();
  const category = String(fields.category || '').trim();
  const type = String(fields.type || '').trim();
  const desc = String(fields.desc || '').trim();
  const badge = String(fields.badge || '').trim() || null;

  if (!name || !Number.isFinite(price) || price <= 0 || !image || !category || !type || !desc) {
    throw new Error('Product name, price, image, category, type and description are required.');
  }

  return {
    name,
    price: +price.toFixed(2),
    image,
    category,
    type,
    badge,
    desc,
  };
}

class Product {
  static getAll()      { return readProducts(); }
  static getById(id)   { return Product.getAll().find(p => p.id === Number(id)); }
  static getCategories() {
    return Category.getAll();
  }
  static getTypes() {
    return types;
  }

  static add(fields) {
    const products = Product.getAll();
    const nextId = products.reduce((max, product) => Math.max(max, Number(product.id) || 0), 0) + 1;
    const product = {
      id: nextId,
      ...normalizeProductFields(fields),
    };
    products.push(product);
    writeProducts(products);
    return product;
  }

  static update(id, fields) {
    const products = Product.getAll();
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx === -1) throw new Error('Product not found.');

    products[idx] = {
      ...products[idx],
      ...normalizeProductFields(fields),
      id: products[idx].id,
    };
    writeProducts(products);
    return products[idx];
  }

  static remove(id) {
    const products = Product.getAll();
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx === -1) throw new Error('Product not found.');

    const [removed] = products.splice(idx, 1);
    writeProducts(products);
    return removed;
  }
}

module.exports = Product;
