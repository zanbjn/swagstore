'use strict';

const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');

const dataFile = path.join(__dirname, '..', 'data', 'products.json');
const backup = dataFile + '.bak';

const SAMPLE_PRODUCT = {
  name: 'Student Test Hoodie',
  price: 21.5,
  image: '/images/bolt-shirt.svg',
  category: 'Apparel',
  type: 'Hoodie',
  badge: 'New',
  desc: 'A test product created by staff.',
};

beforeAll(() => {
  if (fs.existsSync(dataFile)) fs.copyFileSync(dataFile, backup);
});

afterEach(() => {
  if (fs.existsSync(backup)) fs.copyFileSync(backup, dataFile);
});

afterAll(() => {
  if (fs.existsSync(backup)) {
    fs.copyFileSync(backup, dataFile);
    fs.unlinkSync(backup);
  }
});

describe('Product model', () => {
  test('getAll returns all products', () => {
    const products = Product.getAll();
    expect(products).toBeInstanceOf(Array);
    expect(products.length).toBeGreaterThanOrEqual(6);
  });

  test('getById returns the correct product', () => {
    const product = Product.getById(1);
    expect(product).toBeDefined();
    expect(product.id).toBe(1);
    expect(product.name).toContain('Sauce Labs Backpack');
  });

  test('getById returns undefined for missing product', () => {
    expect(Product.getById(999)).toBeUndefined();
  });

  test('getCategories returns unique categories', () => {
    const categories = Product.getCategories();
    expect(Array.isArray(categories)).toBe(true);
    expect(new Set(categories).size).toBe(categories.length);
    expect(categories).toEqual(expect.arrayContaining(['Accessories', 'Apparel', 'Outdoor']));
  });

  test('getTypes returns unique types from JSON', () => {
    const types = Product.getTypes();
    expect(Array.isArray(types)).toBe(true);
    expect(new Set(types).size).toBe(types.length);
    expect(types).toEqual(expect.arrayContaining(['Backpack', 'T-Shirt', 'Onesie']));
  });

  test('add creates and persists a new product', () => {
    const product = Product.add(SAMPLE_PRODUCT);
    expect(product.id).toBeDefined();
    expect(product.name).toBe(SAMPLE_PRODUCT.name);
    expect(Product.getById(product.id)).toMatchObject({ name: SAMPLE_PRODUCT.name });
  });

  test('update changes an existing product', () => {
    const product = Product.add(SAMPLE_PRODUCT);
    const updated = Product.update(product.id, { ...SAMPLE_PRODUCT, name: 'Updated Hoodie', price: 30 });
    expect(updated.name).toBe('Updated Hoodie');
    expect(updated.price).toBe(30);
  });

  test('remove deletes an existing product', () => {
    const product = Product.add(SAMPLE_PRODUCT);
    Product.remove(product.id);
    expect(Product.getById(product.id)).toBeUndefined();
  });

  test('throws when product fields are invalid', () => {
    expect(() => Product.add({ ...SAMPLE_PRODUCT, name: '', price: 0 })).toThrow(/required/i);
  });
});
