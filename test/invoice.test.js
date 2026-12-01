'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, sku: name.toUpperCase().replace(/\s+/g, '-'), price, qty, hsn, gstRate };
}

test('invoice matches checkout HSN slab and capped discount for historical order #1004', function () {
  const items = [
    { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508' }
  ];
  const order = { id: 1004, items, coupon: 'SAVE10' };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total,
      gstPercent: invoiceFigures.rows[0].gstPercent, lineTax: invoiceFigures.rows[0].lineTax },
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst, sgst: checkoutFigures.sgst, total: checkoutFigures.total,
      gstPercent: checkoutFigures.lines[0].gstPercent, lineTax: checkoutFigures.lines[0].tax }
  );
});

test('CURRENT BEHAVIOUR: order #1001 invoice keeps 5% and 12% GST with no coupon', function () {
  const items = [
    item('Rice', 640, 1, '1006', 5),
    item('Ghee', 450, 1, '0405', 12)
  ];
  const order = { id: 1001, items, coupon: '' };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(items, '');

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total,
      rates: invoiceFigures.rows.map(row => row.gstPercent), lineTaxes: invoiceFigures.rows.map(row => row.lineTax) },
    { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176,
      rates: [5, 12], lineTaxes: [32, 54] }
  );
  assert.deepEqual(
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total },
    { subtotal: 1090, discount: 0, tax: 86, total: 1176 }
  );
});

test('CURRENT BEHAVIOUR: order #1002 SAVE10 discount is applied before GST', function () {
  const items = [
    item('Rice', 640, 1, '1006', 5),
    item('Tea', 140, 1, '0902', 18)
  ];
  const order = { id: 1002, items, coupon: 'SAVE10' };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total },
    { subtotal: 780, discount: 78, tax: 51.48, cgst: 25.74, sgst: 25.74, total: 753.48 }
  );
  assert.deepEqual(
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total },
    { subtotal: 780, discount: 78, tax: 51.48, total: 753.48 }
  );
});

test('CURRENT BEHAVIOUR: order #1004 SAVE10 discount uses its ₹150 cap on ₹2,240 subtotal', function () {
  const items = [
    item('Rice', 640, 1, '1006', 5),
    item('Ghee', 400, 4, '0405', 12)
  ];
  const order = { id: 1004, items, coupon: 'SAVE10' };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total },
    { subtotal: 2240, discount: 150, tax: 209, cgst: 104.5, sgst: 104.5, total: 2299 }
  );
  assert.deepEqual(
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total },
    { subtotal: 2240, discount: 150, tax: 209, total: 2299 }
  );
});

test('CURRENT BEHAVIOUR: order #1008 all-18% items use the default GST rate without coupon', function () {
  const items = [
    item('Tea', 140, 2, '0902', 18),
    item('Coffee', 200, 1, '0901', 18)
  ];
  const order = { id: 1008, items, coupon: '' };

  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(items, '');

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total,
      rates: invoiceFigures.rows.map(row => row.gstPercent) },
    { subtotal: 480, discount: 0, tax: 86.4, cgst: 43.2, sgst: 43.2, total: 566.4, rates: [18, 18] }
  );
  assert.deepEqual(
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total },
    { subtotal: 480, discount: 0, tax: 86.4, total: 566.4 }
  );
});
