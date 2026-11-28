'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// New order lines retain HSN but no explicit GST rate. Keep gstRate present
// as null so the invoice exercises its current default-rate fallback.
function item(sku, name, price, qty, hsn) {
  return { sku, name, price, qty, hsn, gstRate: null };
}

function compare(order, expectedInvoice, expectedCheckout) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total,
    rowGstPercents: invoiceFigures.rows.map((row) => row.gstPercent)
  }, expectedInvoice);

  assert.deepEqual({
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total
  }, expectedCheckout);
}

test('invoice uses per-item HSN rates for #1001 mixed 5% and 12% items', () => {
  compare({
    coupon: '',
    items: [
      item('GRN-001', 'Indrayani Basmati Rice 5kg', 640, 1, '1006'),
      item('DRY-001', 'A2 Gir Cow Ghee 500ml', 450, 1, '0405')
    ]
  }, {
    subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43,
    total: 1176, rowGstPercents: [5, 12]
  }, {
    subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43,
    total: 1176
  });
});

test('invoice applies #1002 SAVE10 to subtotal before tax', () => {
  compare({
    coupon: 'SAVE10',
    items: [
      item('GRN-001', 'Indrayani Basmati Rice 5kg', 640, 1, '1006'),
      item('OIL-001', 'Cold-Pressed Sunflower Oil 1L', 190, 2, '1512')
    ]
  }, {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95,
    total: 963.9, rowGstPercents: [5, 5]
  }, {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95,
    total: 963.9
  });
});

test('invoice respects #1004 SAVE10 maximum discount cap before tax', () => {
  compare({
    coupon: 'SAVE10',
    items: [item('OIL-002', 'Groundnut Oil', 1120, 2, '1508')]
  }, {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25,
    total: 2194.5, rowGstPercents: [5]
  }, {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25,
    total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008 all-18% lines without coupon match checkout totals', () => {
  compare({
    coupon: '',
    items: [
      item('BEV-001', 'Assam CTC Masala Chai 250g', 140, 1, '0902'),
      item('BEV-003', 'Kokum Sherbet Concentrate 750ml', 180, 2, '2106')
    ]
  }, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45,
    total: 590, rowGstPercents: [18, 18]
  }, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45,
    total: 590
  });
});

test('invoice matches checkout line GST and capped coupon breakdown for #1004', () => {
  const order = {
    coupon: 'SAVE10',
    items: [item('OIL-002', 'Groundnut Oil', 1120, 2, '1508')]
  };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total
  }, {
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total
  });

  assert.deepEqual(invoiceFigures.rows.map((row) => ({
    hsn: row.hsn,
    gstPercent: row.gstPercent,
    gross: row.line,
    discount: row.discount,
    taxable: row.taxable,
    tax: row.lineTax
  })), checkoutFigures.lines.map((line) => ({
    hsn: line.hsn,
    gstPercent: line.gstPercent,
    gross: line.gross,
    discount: line.discount,
    taxable: line.taxable,
    tax: line.tax
  })));
});
