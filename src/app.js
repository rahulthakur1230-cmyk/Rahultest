const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const state = {
  items: [],
  savedInvoices: JSON.parse(localStorage.getItem('aurumBillInvoices') || '[]')
};

const elements = {
  invoiceNo: document.querySelector('#invoiceNo'),
  invoiceDate: document.querySelector('#invoiceDate'),
  customerName: document.querySelector('#customerName'),
  mobile: document.querySelector('#mobile'),
  goldRate: document.querySelector('#goldRate'),
  gstRate: document.querySelector('#gstRate'),
  itemName: document.querySelector('#itemName'),
  purity: document.querySelector('#purity'),
  weight: document.querySelector('#weight'),
  wastage: document.querySelector('#wastage'),
  making: document.querySelector('#making'),
  stone: document.querySelector('#stone'),
  advancePaid: document.querySelector('#advancePaid'),
  itemsBody: document.querySelector('#itemsBody'),
  emptyState: document.querySelector('#emptyState'),
  displayGoldRate: document.querySelector('#displayGoldRate'),
  previewCustomer: document.querySelector('#previewCustomer'),
  previewInvoice: document.querySelector('#previewInvoice'),
  metalTotal: document.querySelector('#metalTotal'),
  chargesTotal: document.querySelector('#chargesTotal'),
  taxableTotal: document.querySelector('#taxableTotal'),
  gstTotal: document.querySelector('#gstTotal'),
  grandTotal: document.querySelector('#grandTotal'),
  balanceDue: document.querySelector('#balanceDue'),
  savedInvoices: document.querySelector('#savedInvoices'),
  addItemBtn: document.querySelector('#addItemBtn'),
  resetBtn: document.querySelector('#resetBtn'),
  saveBtn: document.querySelector('#saveBtn'),
  printBtn: document.querySelector('#printBtn'),
  clearSavedBtn: document.querySelector('#clearSavedBtn')
};

function toNumber(value) {
  return Number.parseFloat(value) || 0;
}

function formatMoney(value) {
  return currency.format(value);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>\"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '\"': '&quot;'
  }[character]));
}

function createInvoiceNumber() {
  const now = new Date();
  const stamp = now.toISOString().slice(0, 10).replaceAll('-', '');
  const sequence = String(state.savedInvoices.length + 1).padStart(3, '0');
  return `JWL-${stamp}-${sequence}`;
}

function itemTotals(item) {
  const purityFactor = item.purity / 24;
  const effectiveWeight = item.weight + (item.weight * item.wastage / 100);
  const metalValue = effectiveWeight * item.goldRate * purityFactor;
  const charges = item.making + item.stone;
  return {
    effectiveWeight,
    metalValue,
    charges,
    lineTotal: metalValue + charges
  };
}

function invoiceTotals() {
  const subTotals = state.items.reduce((accumulator, item) => {
    const totals = itemTotals(item);
    accumulator.metal += totals.metalValue;
    accumulator.charges += totals.charges;
    return accumulator;
  }, { metal: 0, charges: 0 });

  const taxable = subTotals.metal + subTotals.charges;
  const gst = taxable * toNumber(elements.gstRate.value) / 100;
  const grand = taxable + gst;
  const balance = Math.max(grand - toNumber(elements.advancePaid.value), 0);

  return { ...subTotals, taxable, gst, grand, balance };
}

function renderItems() {
  elements.itemsBody.innerHTML = state.items.map((item, index) => {
    const totals = itemTotals(item);
    return `
      <tr>
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td>${item.purity}K</td>
        <td>${item.weight.toFixed(3)}g<br><small>Eff. ${totals.effectiveWeight.toFixed(3)}g</small></td>
        <td>${formatMoney(totals.metalValue)}</td>
        <td>${formatMoney(totals.charges)}</td>
        <td><strong>${formatMoney(totals.lineTotal)}</strong></td>
        <td><button class="remove-btn" data-index="${index}" type="button">Remove</button></td>
      </tr>
    `;
  }).join('');

  elements.emptyState.hidden = state.items.length > 0;
}

function renderSummary() {
  const totals = invoiceTotals();
  const goldRate = toNumber(elements.goldRate.value);
  elements.displayGoldRate.textContent = `${formatMoney(goldRate)}/g`;
  elements.previewCustomer.textContent = elements.customerName.value || 'Walk-in customer';
  elements.previewInvoice.textContent = `${elements.invoiceNo.value} • ${elements.invoiceDate.value}`;
  elements.metalTotal.textContent = formatMoney(totals.metal);
  elements.chargesTotal.textContent = formatMoney(totals.charges);
  elements.taxableTotal.textContent = formatMoney(totals.taxable);
  elements.gstTotal.textContent = formatMoney(totals.gst);
  elements.grandTotal.textContent = formatMoney(totals.grand);
  elements.balanceDue.textContent = formatMoney(totals.balance);
}

function renderSavedInvoices() {
  if (state.savedInvoices.length === 0) {
    elements.savedInvoices.innerHTML = '<p class="empty-state">No saved invoices yet.</p>';
    return;
  }

  elements.savedInvoices.innerHTML = state.savedInvoices.map((invoice) => `
    <article class="saved-card">
      <strong>${escapeHtml(invoice.invoiceNo)}</strong>
      <span>${escapeHtml(invoice.customerName || 'Walk-in customer')}</span>
      <span>${invoice.itemCount} items • ${formatMoney(invoice.grand)}</span>
    </article>
  `).join('');
}

function render() {
  renderItems();
  renderSummary();
  renderSavedInvoices();
}

function resetItemInputs() {
  elements.itemName.value = '';
  elements.weight.value = '';
  elements.wastage.value = '0';
  elements.making.value = '0';
  elements.stone.value = '0';
  elements.purity.value = '22';
  elements.itemName.focus();
}

function resetInvoice() {
  state.items = [];
  elements.invoiceNo.value = createInvoiceNumber();
  elements.invoiceDate.valueAsDate = new Date();
  elements.customerName.value = '';
  elements.mobile.value = '';
  elements.goldRate.value = '6250';
  elements.gstRate.value = '3';
  elements.advancePaid.value = '0';
  resetItemInputs();
  render();
}

function addItem() {
  const name = elements.itemName.value.trim();
  const weight = toNumber(elements.weight.value);

  if (!name || weight <= 0) {
    elements.itemName.reportValidity();
    elements.weight.reportValidity();
    alert('Enter an ornament name and a valid weight before adding an item.');
    return;
  }

  state.items.push({
    name,
    purity: toNumber(elements.purity.value),
    weight,
    wastage: toNumber(elements.wastage.value),
    making: toNumber(elements.making.value),
    stone: toNumber(elements.stone.value),
    goldRate: toNumber(elements.goldRate.value)
  });

  resetItemInputs();
  render();
}

function removeItem(index) {
  state.items.splice(index, 1);
  render();
}

function saveInvoice() {
  if (state.items.length === 0) {
    alert('Add at least one ornament before saving an invoice.');
    return;
  }

  const totals = invoiceTotals();
  const invoice = {
    invoiceNo: elements.invoiceNo.value,
    invoiceDate: elements.invoiceDate.value,
    customerName: elements.customerName.value,
    mobile: elements.mobile.value,
    itemCount: state.items.length,
    grand: totals.grand,
    balance: totals.balance,
    createdAt: new Date().toISOString()
  };

  state.savedInvoices = [invoice, ...state.savedInvoices].slice(0, 12);
  localStorage.setItem('aurumBillInvoices', JSON.stringify(state.savedInvoices));
  resetInvoice();
}

function clearSavedInvoices() {
  state.savedInvoices = [];
  localStorage.removeItem('aurumBillInvoices');
  renderSavedInvoices();
}

elements.addItemBtn.addEventListener('click', addItem);
elements.resetBtn.addEventListener('click', resetInvoice);
elements.saveBtn.addEventListener('click', saveInvoice);
elements.printBtn.addEventListener('click', () => window.print());
elements.clearSavedBtn.addEventListener('click', clearSavedInvoices);
elements.itemsBody.addEventListener('click', (event) => {
  if (event.target.matches('.remove-btn')) {
    removeItem(Number.parseInt(event.target.dataset.index, 10));
  }
});

document.querySelectorAll('input, select').forEach((field) => {
  field.addEventListener('input', renderSummary);
});

resetInvoice();
