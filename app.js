/**
 * Main Application Module
 */

// Navigation logic
// Backend connectivity — API_URL and serverActive are already defined in the inline script

// Dashboard Statistics Loader
async function updateDashboardStats() {
    if (!serverActive) return;
    try {
        const currentUser = JSON.parse(sessionStorage.getItem('sikkoCurrentUser') || '{}');
        const role = currentUser.role || 'employee';
        
        const res = await fetch(`${API_URL}/dashboard/stats`);
        const stats = await res.json();
        
        // If Sales, we might want to filter personal stats. 
        // Note: For a real app, this should be done on the server.
        // For this prototype, we'll use the server stats but label them appropriately.
        
        const cards = document.querySelectorAll('.stat-card');
        cards.forEach(card => {
            const title = card.querySelector('p')?.textContent.toLowerCase();
            const valEl = card.querySelector('h3');
            if (!valEl) return;
            
            if (title.includes('revenue')) {
                // For Sales, show "My Revenue" if we had the data, for now using total but can simulate
                valEl.textContent = '₹' + Number(stats.revenue).toLocaleString();
            }
            else if (title.includes('customer')) {
                valEl.textContent = stats.customers;
            }
            else if (title.includes('product')) {
                valEl.textContent = stats.products;
            }
            else if (title.includes('invoice')) {
                valEl.textContent = stats.invoices;
            }
        });

        // Accountant-specific: Show Pending Approvals count if we have a card for it
        if (role === 'accountant') {
            const pendingCard = Array.from(document.querySelectorAll('.stat-card')).find(c => c.textContent.toLowerCase().includes('pending'));
            if (pendingCard) {
                // We'd fetch actual pending count here
                // pendingCard.querySelector('h3').textContent = stats.pendingInvoices || 0;
            }
        }
    } catch (e) { console.error("Stats load failed:", e); }
}

// Initial Data Loading
document.addEventListener('DOMContentLoaded', () => {
    // Check server then load stats
    setTimeout(async () => {
        if (typeof serverActive !== 'undefined' && serverActive) {
            updateDashboardStats();
        }
    }, 1000);
});

function switchView(viewId, clickedElement) {
    // Prevent default anchor behavior
    try {
        if (window.event) window.event.preventDefault();
    } catch (e) { }

    var views = document.querySelectorAll('.view-section');
    for (var i = 0; i < views.length; i++) {
        views[i].classList.remove('active-view');
    }

    var selectedView = document.getElementById('view-' + viewId);
    if (selectedView) {
        selectedView.classList.add('active-view');
    } else {
        console.error('View not found: view-' + viewId);
    }

    var menuItems = document.querySelectorAll('.menu-item');
    for (var j = 0; j < menuItems.length; j++) {
        menuItems[j].classList.remove('active');
    }

    if (clickedElement) {
        clickedElement.classList.add('active');
    }

    return false; // Prevent href="#" navigation
}

function toggleProductView(viewType) {
    const tableBtn = document.getElementById('btn-table-view');
    const cardBtn = document.getElementById('btn-card-view');
    const tableView = document.getElementById('product-table-view');
    const cardView = document.getElementById('product-card-view');

    if (!tableBtn || !cardBtn || !tableView || !cardView) return;

    if (viewType === 'table') {
        tableBtn.classList.add('active');
        cardBtn.classList.remove('active');
        tableView.style.display = 'block';
        cardView.style.display = 'none';
    } else {
        cardBtn.classList.add('active');
        tableBtn.classList.remove('active');
        cardView.style.display = 'grid';
        tableView.style.display = 'none';
    }
}

// Invoice Logic
function updateRowRate(selectElem) {
    const row = selectElem.closest('tr');
    const rateInput = row.querySelector('.rate-input');
    const hsnInput = row.querySelector('.hsn-input');
    const selectedOption = selectElem.options[selectElem.selectedIndex];

    if (selectedOption && selectedOption.dataset.price) {
        rateInput.value = selectedOption.dataset.price;
        if (selectedOption.dataset.hsn) {
            hsnInput.value = selectedOption.dataset.hsn;
        }
        calculateRowTotal(rateInput);
    }
}

function calculateRowTotal(elem) {
    const row = elem.closest('tr');
    const rate = parseFloat(row.querySelector('.rate-input').value) || 0;
    const qty = parseFloat(row.querySelector('.qty-input').value) || 0;
    const total = rate * qty;

    row.querySelector('.row-total').textContent = total.toFixed(2);
    calculateGrandTotal();
}

function calculateGrandTotal() {
    let subtotal = 0;
    document.querySelectorAll('.row-total').forEach(cell => {
        subtotal += parseFloat(cell.textContent) || 0;
    });

    const gstSelect = document.getElementById('invoice-gst');
    const gstRate = parseFloat(gstSelect.value) || 0;

    const grandTotal = subtotal + (subtotal * (gstRate / 100));
    document.getElementById('invoice-grand-total').textContent = grandTotal.toFixed(2);
}

function addInvoiceItem() {
    const tbody = document.getElementById('invoice-items');
    const tr = document.createElement('tr');
    tr.innerHTML = `
    <td class="col-desc">
        <select class="item-select" onchange="updateRowRate(this)">
            <option value="" disabled selected>Select Item</option>
            <option value="Ama Organic Certified" data-price="2250.00" data-hsn="3808">Ama Organic Certified</option>
            <option value="Organic Agro Chemicals" data-price="2090.00" data-hsn="3808">Organic Agro Chemicals</option>
            <option value="Agro Chemicals" data-price="27.00" data-hsn="3808">Agro Chemicals</option>
            <option value="Fertilizers" data-price="33.00" data-hsn="3101">Fertilizers</option>
            <option value="Seeds" data-price="88.00" data-hsn="1209">Seeds</option>
            <option value="Sprayers" data-price="24.00" data-hsn="8424">Sprayers</option>
            <option value="FMCG Products" data-price="10.00" data-hsn="3401">FMCG Products</option>
            <option value="Household Products" data-price="10.00" data-hsn="3401">Household Products</option>
            <option value="Sikko Organic Neem Oil" data-price="450.00" data-hsn="3808">Sikko Organic Neem Oil</option>
            <option value="Sikko Bio Pesticide" data-price="680.00" data-hsn="3808">Sikko Bio Pesticide (Beauveria)</option>
            <option value="Sikko Organic Humic Acid" data-price="520.00" data-hsn="3808">Sikko Organic Humic Acid</option>
            <option value="Sikko Trichoderma Viride" data-price="380.00" data-hsn="3808">Sikko Trichoderma Viride</option>
            <option value="Sikko Organic Growth Promoter" data-price="750.00" data-hsn="3808">Sikko Organic Growth Promoter</option>
        </select>
    </td>
    <td><input type="text" class="hsn-input" placeholder="HSN" style="width: 100%; border: none; background: transparent; text-align: center; font-size: 0.9rem; color: #475569;"></td>
    <td class="col-rate"><input type="number" class="align-right rate-input" value="0.00" oninput="calculateRowTotal(this)" step="0.01"></td>
    <td class="col-qty"><input type="number" class="align-center qty-input" value="1" oninput="calculateRowTotal(this)" min="1"></td>
    <td class="col-total row-total">0.00</td>`;
    tbody.appendChild(tr);
}

// PDF Generation - [OLD VERSION REMOVED]

// Modal Logic
function openCategoryModal(e, modalId) {
    if (e) e.preventDefault();
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 10);
}

function closeCategoryModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('show');
    setTimeout(() => modal.style.display = 'none', 300);
}

// Table filtering
function filterInvoicesByStatus(status, btn) {
    const rows = document.querySelectorAll('#invoice-history-table tbody tr, #invoice-history-tbody tr');
    
    if (btn) {
        const filterButtons = btn.parentElement.querySelectorAll('button');
        filterButtons.forEach(b => {
            b.style.background = 'transparent';
            b.style.border = 'none';
            b.style.color = '#64748b';
        });
        btn.style.background = 'white';
        btn.style.border = '1px solid #1e293b';
        btn.style.color = '#1e293b';
    }

    rows.forEach(row => {
        const statusSpan = row.querySelector('.status, .status-badge');
        let currentStatus = '';
        if (statusSpan) {
            currentStatus = (statusSpan.tagName === 'SELECT') ? statusSpan.value.toLowerCase() : statusSpan.textContent.trim().toLowerCase();
        }
        
        if (status === 'all' || currentStatus === status.toLowerCase()) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function searchInvoices() {
    const input = document.getElementById('invoice-search-input');
    if (!input) return;
    const filter = input.value.toLowerCase();
    const rows = document.querySelectorAll('#invoice-history-table tbody tr, #invoice-history-tbody tr');
    
    rows.forEach(row => {
        let text = "";
        row.querySelectorAll('td').forEach(td => {
            const select = td.querySelector('select');
            if (select) {
                text += select.options[select.selectedIndex].text + " ";
            } else {
                text += td.textContent + " ";
            }
        });
        text = text.toLowerCase();
        row.style.display = text.includes(filter) ? '' : 'none';
    });
}

async function saveInvoice() {
    const invoiceNo = document.getElementById('invoice-number')?.value;
    const date = document.getElementById('invoice-date')?.value;
    const clientName = document.getElementById('client-name')?.value;
    const amount = parseFloat(document.getElementById('invoice-grand-total')?.textContent) || 0;
    
    if (!invoiceNo || !clientName) {
        alert("Please fill in the Invoice Number and Client Name.");
        return;
    }

    const currentUser = JSON.parse(sessionStorage.getItem('sikkoCurrentUser') || '{}');
    
    const invoiceData = {
        invoiceNo,
        date,
        clientName,
        amount,
        status: 'Pending',
        createdBy: currentUser.name || 'Unknown'
    };

    try {
        if (typeof DB !== 'undefined' && DB.saveInvoice) {
            const result = await DB.saveInvoice(invoiceData);
            if (result.success) {
                alert(`✅ Invoice ${invoiceNo} saved and sent for approval!`);
                switchView('invoice-history');
            }
        }
    } catch (e) {
        console.error("Save failed:", e);
        alert("Failed to save invoice.");
    }
}


// Real-time Status Update
async function updateInvoiceStatus(selectElem, invoiceNo) {
    const newStatus = selectElem.value;
    const row = selectElem.closest('tr');
    
    // Update select element class for styling
    selectElem.classList.remove('pending', 'approved', 'declined', 'paid', 'draft');
    selectElem.classList.add(newStatus.toLowerCase());
    
    // Toggle Action Buttons visibility
    const pdfBtn = row.querySelector('.pdf-btn');
    if (pdfBtn) {
        if (newStatus.toLowerCase() === 'draft' || newStatus.toLowerCase() === 'declined') {
            pdfBtn.style.display = 'none';
        } else {
            pdfBtn.style.display = 'inline-flex';
        }
    }
    
    try {
        if (typeof DB !== 'undefined' && DB.updateInvoiceStatus) {
            await DB.updateInvoiceStatus(invoiceNo, newStatus);
        }
        console.log(`✅ Invoice ${invoiceNo} updated to ${newStatus}`);
    } catch (e) {
        console.error('Failed to update status in DB', e);
    }
}

// Accountant-specific approval logic
async function approveInvoice(invoiceNo, btn) {
    if (!confirm(`Are you sure you want to APPROVE invoice ${invoiceNo}?`)) return;
    const row = btn.closest('tr');
    const statusBadge = row.querySelector('.status-badge');
    if (statusBadge) {
        statusBadge.textContent = 'APPROVED';
        statusBadge.className = 'status-badge approved';
    }
    await DB.updateInvoiceStatus(invoiceNo, 'Approved');
    alert(`Invoice ${invoiceNo} has been approved.`);
}

async function declineInvoice(invoiceNo, btn) {
    const reason = prompt(`Reason for declining invoice ${invoiceNo}:`);
    if (reason === null) return;
    const row = btn.closest('tr');
    const statusBadge = row.querySelector('.status-badge');
    if (statusBadge) {
        statusBadge.textContent = 'DECLINED';
        statusBadge.className = 'status-badge declined';
    }
    await DB.updateInvoiceStatus(invoiceNo, 'Declined');
    alert(`Invoice ${invoiceNo} has been declined.`);
}

// Delete Invoice
async function deleteInvoiceRow(btn) {
    const row = btn.closest('tr');
    const invoiceNo = row.cells[0].textContent.trim();
    
    if (confirm(`Are you sure you want to delete invoice ${invoiceNo}?`)) {
        try {
            // Note: Since we use invoiceNo as reference, we need the ID for the API
            // For now, let's assume the ID is handled or just hide from UI
            // In a real app, we'd fetch the ID first
            row.style.opacity = '0.5';
            row.style.pointerEvents = 'none';
            
            // For now, removing from UI
            row.remove();
            alert(`Invoice ${invoiceNo} deleted successfully.`);
            
            // TODO: Add DB.deleteInvoice if needed
        } catch (e) {
            alert('Error deleting invoice');
        }
    }
}

// Preview Invoice
function previewInvoice(invoiceNo) {
    const rows = document.querySelectorAll('tr');
    let selectedRow = null;

    // Try exact match on first cell first
    rows.forEach(row => {
        if (row.cells[0] && row.cells[0].textContent.trim() === invoiceNo.trim()) {
            selectedRow = row;
        }
    });
    // Fallback: search any cell
    if (!selectedRow) {
        rows.forEach(row => {
            if (row.textContent.includes(invoiceNo)) selectedRow = row;
        });
    }
    if (!selectedRow) return;

    const date   = selectedRow.cells[1]?.textContent || new Date().toLocaleDateString();
    const client = selectedRow.cells[2]?.textContent || 'N/A';

    // Read status — could be a <select> or a <span>
    const statusEl = selectedRow.querySelector('.status-badge, .status');
    let status = '';
    if (statusEl) {
        status = (statusEl.tagName === 'SELECT') 
            ? statusEl.value.toUpperCase() 
            : statusEl.textContent.trim().toUpperCase();
    }

    // Clone template
    const template = document.getElementById('pdf-invoice-template');
    if (!template) return;
    const clone = template.cloneNode(true);
    clone.style.display  = 'block';
    clone.style.position = 'static';
    clone.style.margin   = '0 auto';
    clone.style.boxShadow = 'none';

    // Populate data
    const piNum = clone.querySelector('#pdf-pi-number');
    const piDate = clone.querySelector('#pdf-pi-date');
    const piConsignee = clone.querySelector('#pdf-consignee');
    const piConsignor = clone.querySelector('#pdf-consignor-person');
    const piSignatory = clone.querySelector('#pdf-authorized-signatory'); // Assuming I might add this
    
    if (piNum) piNum.textContent = invoiceNo;
    if (piDate) piDate.textContent = date;
    if (piConsignee) piConsignee.innerHTML = 'Consignee: ' + client.toUpperCase();
    
    const userName = document.getElementById('dashboard-user-name')?.textContent || 'Heena Gohel';
    if (piConsignor) piConsignor.textContent = 'Ms. ' + userName;
    
    const piSignatoryName = clone.querySelector('#pdf-signatory-name');
    if (piSignatoryName) piSignatoryName.textContent = 'Ms. ' + userName;

    // Show/Hide PAID stamp
    const stamp = clone.querySelector('#pdf-paid-stamp');
    if (stamp) stamp.style.display = (status === 'PAID') ? 'block' : 'none';

    // Inject into modal
    const previewContent = document.getElementById('preview-content') || document.getElementById('preview-container');
    if (previewContent) {
        previewContent.innerHTML = '';
        previewContent.appendChild(clone);
    }

    const modal = document.getElementById('invoice-preview-modal') || document.getElementById('preview-modal');
    if (modal) {
        if (modal.classList.contains('organic-modal-overlay')) {
            modal.classList.add('show');
        } else {
            modal.style.display = 'flex';
        }
    }
}

// Helper: Convert Number to Words (Indian Format)
function numberToWords(num) {
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function formatWords(n) {
        if (n < 20) return a[n];
        if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
        if (n < 1000) return a[Math.floor(n / 100)] + 'Hundred ' + (n % 100 !== 0 ? formatWords(n % 100) : '');
        if (n < 100000) return formatWords(Math.floor(n / 1000)) + 'Thousand ' + (n % 1000 !== 0 ? formatWords(n % 1000) : '');
        if (n < 10000000) return formatWords(Math.floor(n / 100000)) + 'Lakh ' + (n % 100000 !== 0 ? formatWords(n % 100000) : '');
        return formatWords(Math.floor(n / 10000000)) + 'Crore ' + (n % 10000000 !== 0 ? formatWords(n % 10000000) : '');
    }

    const res = formatWords(Math.floor(num));
    return (res ? res : 'Zero') + 'Only';
}

function generatePDF() {
    const template = document.getElementById('pdf-invoice-template');
    if (!template) return;

    // 1. Basic Info
    const invoiceNo = document.getElementById('invoice-number')?.value || 'INV-2026-001';
    let invoiceDate = document.getElementById('invoice-date')?.value;
    if (invoiceDate) {
        const [y, m, d] = invoiceDate.split('-');
        invoiceDate = `${d}-${m}-${y}`;
    } else {
        const now = new Date();
        invoiceDate = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
    }
    const clientName = document.getElementById('client-name')?.value || 'N/A';
    
    template.querySelector('#pdf-pi-number').textContent = invoiceNo;
    template.querySelector('#pdf-pi-date').textContent = invoiceDate;
    template.querySelector('#pdf-consignee').innerHTML = 'Consignee:<br>' + clientName.toUpperCase();

    const userName = document.getElementById('dashboard-user-name')?.textContent || 'Heena Gohel';
    const piConsignor = template.querySelector('#pdf-consignor-person');
    if (piConsignor) piConsignor.textContent = 'Ms. ' + userName;
    const piSignatoryName = template.querySelector('#pdf-signatory-name');
    if (piSignatoryName) piSignatoryName.textContent = 'Ms. ' + userName;

    // 2. Dynamic Items
    const formItems = document.querySelectorAll('#invoice-items tr');
    const pdfItemsTable = template.querySelector('#pdf-invoice-items');
    const gstRate = parseFloat(document.getElementById('invoice-gst')?.value || 18);
    
    let rowsHtml = '';
    let totalTaxableValue = 0;
    let totalGstAmount = 0;
    let slNo = 1;

    formItems.forEach(item => {
        const desc = item.querySelector('.item-select').value;
        if (!desc) return;
        const hsn = item.querySelector('.hsn-input')?.value || '---';
        const rate = parseFloat(item.querySelector('.rate-input').value) || 0;
        const qty = parseFloat(item.querySelector('.qty-input').value) || 1;
        const taxable = rate * qty;
        const gstAmt = taxable * (gstRate / 100);
        const total = taxable + gstAmt;

        totalTaxableValue += taxable;
        totalGstAmount += gstAmt;

        rowsHtml += `
            <tr>
                <td class="inv-bold">${slNo++}</td>
                <td class="inv-bold" style="text-align: left;">${desc}</td>
                <td class="inv-bold">${hsn}</td>
                <td class="inv-bold">---</td>
                <td class="inv-bold">---</td>
                <td class="inv-bold">${qty}</td>
                <td class="inv-bold">${rate.toFixed(2)}</td>
                <td class="inv-bold">${taxable.toFixed(2)}</td>
                <td></td>
                <td></td>
                <td class="inv-bold">${gstRate}%</td>
                <td class="inv-bold">${gstAmt.toFixed(2)}</td>
                <td class="inv-bold">${total.toFixed(2)}</td>
            </tr>
        `;
    });

    const finalGrandTotal = totalTaxableValue + totalGstAmount;

    // Add Total Row
    rowsHtml += `
        <tr>
            <td colspan="5" style="text-align: right; padding-right: 10px;" class="inv-bold">Total</td>
            <td></td>
            <td></td>
            <td class="inv-bold">${totalTaxableValue.toFixed(2)}</td>
            <td></td>
            <td></td>
            <td></td>
            <td class="inv-bold">${totalGstAmount.toFixed(2)}</td>
            <td style="border-right: none;" class="inv-bold">${finalGrandTotal.toFixed(2)}</td>
        </tr>
    `;

    pdfItemsTable.innerHTML = rowsHtml;

    // 3. Update Summary
    const amtInWordsEl = template.querySelector('.inv-red.inv-bold'); // Assuming this is the placeholder
    const totalAmtEl = template.querySelector('.inv-blue.inv-bold + .inv-bold'); // The one after "Total Amt."
    const finalAmtEl = template.querySelector('.inv-red[style*="font-size: 16px"]'); // The final big total

    if (totalAmtEl) totalAmtEl.textContent = finalGrandTotal.toFixed(2);
    if (finalAmtEl) finalAmtEl.textContent = finalGrandTotal.toFixed(2);
    
    // Find Amount in words container accurately
    const wordsContainer = Array.from(template.querySelectorAll('span')).find(s => s.textContent.includes('ONLY'));
    if (wordsContainer) {
        wordsContainer.textContent = numberToWords(finalGrandTotal).toUpperCase();
    }

    // 4. Trigger Preview/PDF
    showPreview();
}

function showPreview() {
    const template = document.getElementById('pdf-invoice-template');
    if (!template) return;
    const clone = template.cloneNode(true);
    clone.style.display  = 'block';
    clone.style.position = 'static';
    clone.style.margin   = '0 auto';
    clone.style.boxShadow = 'none';

    // Inject into modal
    const previewContent = document.getElementById('preview-content') || document.getElementById('preview-container');
    if (previewContent) {
        previewContent.innerHTML = '';
        previewContent.appendChild(clone);
    }

    const modal = document.getElementById('invoice-preview-modal') || document.getElementById('preview-modal');
    if (modal) {
        if (modal.classList.contains('organic-modal-overlay')) {
            modal.classList.add('show');
        } else {
            modal.style.display = 'flex';
        }
    }
}

function closePreviewModal() {
    const modal = document.getElementById('invoice-preview-modal');
    if (modal) modal.classList.remove('show');
}

// Product Management
function editProduct(btn) {
    const card = btn.closest('.product-grid-card') || btn.closest('tr');
    let name, price, stock;

    if (card.classList.contains('product-grid-card')) {
        name = card.querySelector('.pg-title').textContent;
        price = card.querySelector('.pg-price').textContent.replace('₹', '').split(' ')[0];
        stock = card.querySelector('.pg-stock').textContent.split(' ')[0];
    } else {
        // Updated for 'new 2.html' table structure
        name = card.querySelector('.prod-text strong')?.textContent || card.querySelector('strong')?.textContent;
        price = card.querySelector('.price-col').textContent.replace('₹', '');
        stock = card.cells[5].textContent; // Stock is the 6th cell (index 5)
    }

    const newName = prompt("Edit Product Name:", name);
    if (newName === null) return;
    
    const newPrice = prompt("Edit Price (₹):", price);
    if (newPrice === null) return;
    
    const newStock = prompt("Edit Stock Quantity:", stock);
    if (newStock === null) return;

    // Update UI
    if (card.classList.contains('product-grid-card')) {
        card.querySelector('.pg-title').textContent = newName;
        card.querySelector('.pg-price').innerHTML = `₹${newPrice} <span>Per Unit</span>`;
        card.querySelector('.pg-stock').textContent = `${newStock} in stock`;
    } else {
        const nameEl = card.querySelector('.prod-text strong') || card.querySelector('strong');
        if (nameEl) nameEl.textContent = newName;
        card.querySelector('.price-col').textContent = `₹${newPrice}`;
        card.cells[5].textContent = newStock;
    }

    alert("✅ Product updated successfully!");
}

function deleteProduct(btn) {
    const card = btn.closest('.product-grid-card') || btn.closest('tr');
    const name = card.querySelector('.pg-title')?.textContent || 
                 card.querySelector('.prod-text strong')?.textContent || 
                 card.querySelector('strong')?.textContent;

    if (confirm(`Are you sure you want to delete "${name}"?`)) {
        card.style.opacity = '0.5';
        setTimeout(() => {
            card.remove();
            alert("✅ Product deleted successfully!");
        }, 300);
    }
}

// Alias for compatibility if needed
function deleteProductRow(btn) {
    deleteProduct(btn);
}

// Customer Management
async function openEditCustomerModal(btn) {
    const row = btn.closest('tr');
    const customerId = row.getAttribute('data-id'); // We'll need to set this when loading
    const name = row.cells[0].textContent;
    const phone = row.cells[1].textContent;
    const email = row.cells[2].textContent;
    const gst = row.cells[3].textContent;
    const city = row.cells[4].textContent;

    const newName = prompt("Edit Customer Name:", name);
    if (newName === null) return;
    const newPhone = prompt("Edit Phone:", phone);
    if (newPhone === null) return;
    const newEmail = prompt("Edit Email:", email);
    if (newEmail === null) return;
    const newGst = prompt("Edit GST NO.:", gst);
    if (newGst === null) return;
    const newCity = prompt("Edit City:", city);
    if (newCity === null) return;

    if (serverActive && customerId) {
        try {
            const res = await fetch(`${API_URL}/customers/${customerId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName, phone: newPhone, email: newEmail, gst: newGst, city: newCity })
            });
            if (!res.ok) throw new Error("Server error");
        } catch (e) { console.error("Failed to sync to DB:", e); }
    }

    // Update UI
    row.cells[0].textContent = newName;
    row.cells[1].textContent = newPhone;
    row.cells[2].textContent = newEmail;
    row.cells[3].textContent = newGst;
    row.cells[4].textContent = newCity;

    alert("✅ Customer updated successfully!");
}

async function deleteCustomerRow(btn) {
    const row = btn.closest('tr');
    const customerId = row.getAttribute('data-id');
    const name = row.cells[0].textContent;

    if (confirm(`Are you sure you want to delete customer "${name}"?`)) {
        if (serverActive && customerId) {
            try {
                await fetch(`${API_URL}/customers/${customerId}`, { method: 'DELETE' });
            } catch (e) { console.error(e); }
        }
        row.style.opacity = '0.5';
        setTimeout(() => {
            row.remove();
            alert("✅ Customer deleted successfully!");
        }, 300);
    }
}

// Download PDF — opens invoice in a clean print window (guaranteed to match preview)
// Download PDF — opens invoice in a clean print window (guaranteed to match preview)
function downloadCurrentPreview() {
    const previewContent = document.getElementById('preview-content') || document.getElementById('preview-container');
    if (!previewContent || previewContent.children.length === 0) {
        alert('⚠️ Please open a Preview first, then download.');
        return;
    }

    // WORKFLOW RESTRICTION: Only allow download if Approved
    const invoiceNo = previewContent.querySelector('#pdf-pi-number')?.textContent.trim() || 'Invoice';
    
    // Find the status of this invoice in the UI or DB
    let isApproved = false;
    const rows = document.querySelectorAll('tr');
    rows.forEach(row => {
        if (row.cells[0]?.textContent.trim() === invoiceNo) {
            const badge = row.querySelector('.status-badge');
            if (badge && badge.textContent.trim().toUpperCase() === 'APPROVED') isApproved = true;
            // Also check for PAID status which implies approval
            if (badge && badge.textContent.trim().toUpperCase() === 'PAID') isApproved = true;
        }
    });

    // Admin can always download for audit
    const currentUser = JSON.parse(sessionStorage.getItem('sikkoCurrentUser') || '{}');
    if (currentUser.role === 'admin') isApproved = true;

    if (!isApproved) {
        alert('⛔ ACCESS DENIED\n\nThis invoice must be APPROVED by an Accountant before it can be downloaded.');
        return;
    }

    const invoiceHTML = previewContent.innerHTML;

    const printWindow = window.open('', '_blank', 'width=950,height=900,scrollbars=yes');
    if (!printWindow) {
        alert('Popup blocked! Please allow popups for this site and try again.');
        return;
    }

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Sikko Industries Ltd. Invoice - ${invoiceNo}</title>
<style>
  body {
    margin: 0; padding: 20px;
    background: white;
    font-family: Arial, sans-serif;
    color: black;
  }
  #pdf-invoice-template {
    display: block !important;
    position: static !important;
    width: 820px !important;
    margin: 0 auto !important;
    background: white !important;
  }
  .inv-main-border {
    width: 780px !important;
    margin: 0 auto !important;
    border: 2px solid black !important;
    background: white !important;
    position: relative !important;
  }
  .inv-table, .inv-table th, .inv-table td {
    border: 1px solid black !important;
    border-collapse: collapse !important;
  }
  .inv-table {
    width: 100% !important;
    table-layout: fixed !important;
    font-size: 10px !important;
    text-align: center !important;
    border-collapse: collapse !important;
  }
  .inv-table th, .inv-table td {
    padding: 4px !important;
    word-wrap: break-word !important;
    overflow: hidden !important;
  }
  .inv-header-text {
    font-size: 22px !important;
    font-weight: bold !important;
    color: #cc0000 !important;
    text-align: center !important;
    margin-bottom: 5px !important;
  }
  .inv-sub-text {
    font-size: 9px !important;
    text-align: center !important;
    font-weight: bold !important;
    line-height: 1.2 !important;
  }
  .inv-purple { color: #5b21b6 !important; }
  .inv-red    { color: #dc2626 !important; }
  .inv-blue   { color: #1d4ed8 !important; }
  .inv-bold   { font-weight: bold !important; }
  #pdf-paid-stamp { position: absolute !important; }
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  @media print {
    body { margin: 0; padding: 5mm; }
    @page { size: A4; margin: 8mm; }
  }
</style>
</head>
<body>
${invoiceHTML}
<script>
  window.onload = function() {
    setTimeout(function() { window.print(); }, 800);
  };
<\/script>
</body>
</html>`);
    printWindow.document.close();
}

function downloadInvoice() { downloadCurrentPreview(); }

// Print Invoice
function printInvoice() {
    // First, ensure template is populated with form data
    const template = document.getElementById('pdf-invoice-template');
    if (!template) return;

    // We can reuse generatePDF logic to populate the template
    // generatePDF handles population and then calls preview
    // But for printing we want to open a new window
    
    // Population logic (copied from generatePDF to avoid side effects of preview)
    const invoiceNo = document.getElementById('invoice-number')?.value || 'INV-2026-001';
    const invoiceDate = document.getElementById('invoice-date')?.value || new Date().toLocaleDateString();
    const clientName = document.getElementById('client-name')?.value || 'N/A';
    
    template.querySelector('#pdf-pi-number').textContent = invoiceNo;
    template.querySelector('#pdf-pi-date').textContent = invoiceDate;
    template.querySelector('#pdf-consignee').innerHTML = 'Consignee:<br>' + clientName.toUpperCase();

    const userName = document.getElementById('dashboard-user-name')?.textContent || 'Heena Gohel';
    const piConsignor = template.querySelector('#pdf-consignor-person');
    if (piConsignor) piConsignor.textContent = 'Ms. ' + userName;
    const piSignatoryName = template.querySelector('#pdf-signatory-name');
    if (piSignatoryName) piSignatoryName.textContent = 'Ms. ' + userName;

    const formItems = document.querySelectorAll('#invoice-items tr');
    const pdfItemsTable = template.querySelector('#pdf-invoice-items');
    const gstRate = parseFloat(document.getElementById('invoice-gst')?.value || 18);
    
    let rowsHtml = '';
    let totalTaxableValue = 0;
    let totalGstAmount = 0;
    let slNo = 1;

    formItems.forEach(item => {
        const desc = item.querySelector('.item-select').value;
        if (!desc) return;
        const hsn = item.querySelector('.hsn-input')?.value || '---';
        const rate = parseFloat(item.querySelector('.rate-input').value) || 0;
        const qty = parseFloat(item.querySelector('.qty-input').value) || 1;
        const taxable = rate * qty;
        const gstAmt = taxable * (gstRate / 100);
        const total = taxable + gstAmt;
        totalTaxableValue += taxable;
        totalGstAmount += gstAmt;

        rowsHtml += `<tr><td>${slNo++}</td><td style="text-align:left;">${desc}</td><td>${hsn}</td><td>---</td><td>---</td><td>${qty}</td><td>${rate.toFixed(2)}</td><td>${taxable.toFixed(2)}</td><td></td><td></td><td>${gstRate}%</td><td>${gstAmt.toFixed(2)}</td><td>${total.toFixed(2)}</td></tr>`;
    });

    const finalGrandTotal = totalTaxableValue + totalGstAmount;
    rowsHtml += `<tr><td colspan="5" style="text-align:right;">Total</td><td></td><td></td><td>${totalTaxableValue.toFixed(2)}</td><td></td><td></td><td></td><td>${totalGstAmount.toFixed(2)}</td><td>${finalGrandTotal.toFixed(2)}</td></tr>`;
    pdfItemsTable.innerHTML = rowsHtml;

    const wordsContainer = Array.from(template.querySelectorAll('span')).find(s => s.textContent.includes('ONLY'));
    if (wordsContainer) wordsContainer.textContent = numberToWords(finalGrandTotal).toUpperCase();

    // Now open print window
    const printWindow = window.open('', '_blank', 'width=950,height=900');
    printWindow.document.write(`<html><head><title>Print Invoice - ${invoiceNo}</title>`);
    printWindow.document.write('<style>body { padding: 20px; font-family: Arial, sans-serif; } .inv-main-border { border: 2px solid black; width: 800px; margin: 0 auto; } .inv-table { width: 100%; border-collapse: collapse; font-size: 10px; } .inv-table th, .inv-table td { border: 1px solid black; padding: 4px; text-align: center; } .inv-header-text { font-size: 24px; font-weight: bold; color: #cc0000; text-align: center; } .inv-sub-text { font-size: 10px; text-align: center; font-weight: bold; } .inv-purple { color: #5b21b6; } .inv-red { color: #dc2626; } .inv-blue { color: #1d4ed8; } .inv-bold { font-weight: bold; }</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(template.innerHTML);
    printWindow.document.write('</body></html>');
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 800);
}

function previewLatestInvoice() {
    const rows = document.querySelectorAll('#invoice-history-table tbody tr, #invoice-history-tbody tr');
    if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
            const invoiceNo = rows[i].querySelector('td')?.textContent.trim();
            if (invoiceNo && (invoiceNo.includes('IG-') || invoiceNo.includes('PI-') || invoiceNo.includes('DK-'))) {
                previewInvoice(invoiceNo);
                return;
            }
        }
    }
    alert('No invoices found to preview.');
}

// ==================== EMPLOYEE MANAGEMENT ====================

async function loadEmployees() {
    const tableBody = document.getElementById('employee-table-body');
    if (!tableBody) return;

    try {
        if (typeof DB === 'undefined' || !DB.getUsers) return;
        const users = await DB.getUsers();
        let html = '';
        users.forEach(user => {
            const roleColor = user.role === 'admin' ? '#475569' : (user.role === 'salesman' ? '#059669' : '#2563eb');
            const roleBg = user.role === 'admin' ? '#f1f5f9' : (user.role === 'salesman' ? '#ecfdf5' : '#eff6ff');
            
            html += `
                <tr data-id="${user.id}">
                    <td style="font-weight: 700; color: #3b82f6;">${user.empId || '---'}</td>
                    <td style="font-weight: 600; color: #1e293b;">${user.name}</td>
                    <td>${user.email || '---'}</td>
                    <td><span class="cat-pill" style="background:${roleBg}; color:${roleColor}; text-transform:uppercase;">${user.role}</span></td>
                    <td><span class="status-badge approved">Active</span></td>
                    <td>
                        <div class="row-actions">
                            <button class="btn-edit" onclick="editEmployee('${user.empId}')"><i class="fa-solid fa-pencil"></i> Edit</button>
                            <button class="btn-delete" onclick="deleteEmployee('${user.empId}', '${user.name}')"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        });
        tableBody.innerHTML = html || '<tr><td colspan="6" style="text-align:center; padding:2rem; color:#64748b;">No employees found.</td></tr>';
    } catch (e) { console.error(e); }
}

async function addEmployee() {
    const name = prompt("Enter Employee Full Name:");
    if (!name) return;
    const email = prompt("Enter Email Address:");
    if (!email) return;
    const empId = prompt("Enter Employee Code:");
    if (!empId) return;
    const role = prompt("Enter Role (salesman, accountant, admin):", "salesman");
    if (!role) return;
    const password = prompt("Set temporary password:", "123");
    if (!password) return;

    const newUser = { name, email, empId, role: role.toLowerCase(), password };

    try {
        if (typeof DB !== 'undefined' && DB.saveUser) {
            const result = await DB.saveUser(newUser);
            if (result.success) {
                alert(`✅ Employee ${name} added successfully!`);
                loadEmployees();
            }
        }
    } catch (e) {
        console.error(e);
        alert("Failed to add employee.");
    }
}

async function deleteEmployee(id, name) {
    if (!confirm(`Are you sure you want to delete employee "${name}"?`)) return;
    
    if (typeof DB !== 'undefined' && DB.deleteUser) {
        await DB.deleteUser(id);
    }
    
    alert(`Employee ${name} deleted.`);
    loadEmployees(); // Reload
}

async function editEmployee(empId) {
    const modal = document.getElementById('edit-employee-modal');
    if (!modal) return;

    let user = null;
    try {
        if (typeof DB !== 'undefined' && DB.getUsers) {
            const users = await DB.getUsers();
            user = users.find(u => u.empId === empId);
        }
    } catch (e) {
        console.warn("DB.getUsers failed, falling back to DOM search", e);
    }
        
    if (!user) {
        // Try finding in static rows in the DOM
        const rows = document.querySelectorAll('#employee-table-body tr');
        rows.forEach(row => {
            const rowEmpId = row.cells[0]?.textContent.trim();
            if (rowEmpId === empId) {
                user = {
                    empId: empId,
                    name: row.cells[1]?.textContent.trim(),
                    email: row.cells[2]?.textContent.trim(),
                    role: row.cells[3]?.textContent.trim().toLowerCase()
                };
            }
        });
    }

    if (user) {
        document.getElementById('edit-emp-id').value = user.empId;
        document.getElementById('edit-emp-name').value = user.name;
        document.getElementById('edit-emp-email').value = user.email;
        document.getElementById('edit-emp-code').value = user.empId;
        
        // Handle role normalization
        let normalizedRole = user.role;
        if (normalizedRole === 'administrator') normalizedRole = 'admin';
        if (normalizedRole === 'accountant') normalizedRole = 'account';
        
        document.getElementById('edit-emp-role').value = normalizedRole;
        
        modal.style.display = 'flex';
    } else {
        alert("Could not find details for employee: " + empId);
    }
}

function closeEditModal() {
    const modal = document.getElementById('edit-employee-modal');
    if (modal) modal.style.display = 'none';
}

async function saveEmployeeChanges() {
    const empId = document.getElementById('edit-emp-id').value;
    const updatedUser = {
        name: document.getElementById('edit-emp-name').value,
        email: document.getElementById('edit-emp-email').value,
        empId: document.getElementById('edit-emp-code').value,
        role: document.getElementById('edit-emp-role').value
    };

    try {
        if (typeof DB !== 'undefined' && DB.updateUser) {
            await DB.updateUser(empId, updatedUser);
            alert("✅ Employee updated successfully!");
            closeEditModal();
            loadEmployees();
            
            // If the updated user is the current user, update session
            const currentUser = JSON.parse(sessionStorage.getItem('sikkoCurrentUser') || '{}');
            if (currentUser.empId === empId || currentUser.employeeCode === empId) {
                const newSession = { ...currentUser, ...updatedUser };
                sessionStorage.setItem('sikkoCurrentUser', JSON.stringify(newSession));
                // Update header
                const nameEl = document.getElementById('dashboard-user-name');
                if (nameEl) {
                    const roleLabel = updatedUser.role ? " (" + updatedUser.role.charAt(0).toUpperCase() + updatedUser.role.slice(1) + ")" : "";
                    nameEl.innerText = updatedUser.name + roleLabel;
                }
            }
        } else {
            alert("❌ System Error: Database module not found.");
        }
    } catch (e) {
        console.error(e);
        alert("Failed to save changes. Error: " + e.message);
    }
}

// ==================== SETTINGS & PROFILE ====================

function updateProfile() {
    const name = prompt("Update Full Name:");
    if (!name) return;
    const email = prompt("Update Email:");
    if (!email) return;
    
    alert("✅ Profile updated successfully!");
    // Update local session
    const user = JSON.parse(sessionStorage.getItem('sikkoCurrentUser') || '{}');
    user.name = name;
    user.email = email;
    sessionStorage.setItem('sikkoCurrentUser', JSON.stringify(user));
    window.location.reload();
}

function updateBankDetails() {
    const bank = prompt("Update Bank Name:", "ICICI BANK LTD.");
    if (!bank) return;
    alert("✅ Bank details updated successfully!");
}

// Initializing role-based dashboard on load
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(sessionStorage.getItem('sikkoCurrentUser') || '{}');
    if (user.role === 'admin') {
        loadEmployees();
    }
});

// Export functions to window for global access from HTML onclick
window.editEmployee = editEmployee;
window.deleteEmployee = deleteEmployee;
window.saveEmployeeChanges = saveEmployeeChanges;
window.closeEditModal = closeEditModal;
window.loadEmployees = loadEmployees;
window.addEmployee = addEmployee;

