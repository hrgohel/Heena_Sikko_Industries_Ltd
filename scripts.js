
            function toggleAuthMode(mode) {
                if (mode === 'register') {
                    document.getElementById('login-form-container').style.display = 'none';
                    document.getElementById('register-form-container').style.display = 'block';
                } else {
                    document.getElementById('register-form-container').style.display = 'none';
                    document.getElementById('login-form-container').style.display = 'block';
                }
            }

            function handleLogin(e) {
                e.preventDefault();
                const name = document.getElementById('login-name').value;
                const pass = document.getElementById('login-password').value;

                let users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
                const user = users.find(u => u.name.toLowerCase() === name.toLowerCase() && u.password === pass);

                if (user) {
                    // Successful login
                    document.getElementById('auth-screen').style.display = 'none';
                    document.getElementById('main-app').style.display = 'block';

                    // Ensure dashboard is the active view on login
                    switchView('dashboard');

                    // Update dashboard name based on logged in user
                    document.getElementById('dashboard-user-name').textContent = user.name;
                } else {
                    alert('Invalid Name or Password. Please register first if you are a new user.');
                }
            }

            function handleRegister(e) {
                e.preventDefault();
                const name = document.getElementById('reg-name').value;
                const empId = document.getElementById('reg-emp-id').value;
                const email = document.getElementById('reg-email').value;
                const pass = document.getElementById('reg-password').value;

                let users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];

                if (users.find(u => u.name.toLowerCase() === name.toLowerCase())) {
                    alert('An account with this Name already exists. Please login.');
                    return;
                }

                users.push({ name, empId, email, password: pass });
                localStorage.setItem('sikkoUsers', JSON.stringify(users));

                alert('Registration successful! Please login with your new credentials.');
                toggleAuthMode('login');
                document.getElementById('login-name').value = name;
            }

            function handleLogout() {
                // Transition back to the Auth Screen
                document.getElementById('main-app').style.display = 'none';
                document.getElementById('auth-screen').style.display = 'flex';
                // Reset form inputs (optional)
                document.querySelectorAll('.auth-form input').forEach(input => input.value = '');
                // Switch back to Dashboard view by default so it's ready on next login
                switchView('dashboard');
            }

            // Navigation logic
            function switchView(viewId, clickedElement) {
                try { if (window.event) window.event.preventDefault(); } catch (e) { }

                // Hide all view sections
                const views = document.querySelectorAll('.view-section');
                views.forEach(view => {
                    view.classList.remove('active-view');
                });

                // Show the selected view
                const selectedView = document.getElementById('view-' + viewId);
                if (selectedView) {
                    selectedView.classList.add('active-view');
                }

                // Remove active class from all menu items
                const menuItems = document.querySelectorAll('.menu-item');
                menuItems.forEach(item => {
                    item.classList.remove('active');
                });

                // Add active class to the clicked menu item
                if (clickedElement && clickedElement.classList) {
                    clickedElement.classList.add('active');
                } else {
                    const matchingMenuItem = document.querySelector(`.menu-item[onclick*="'${viewId}'"]`);
                    if (matchingMenuItem) {
                        matchingMenuItem.classList.add('active');
                    }
                }
            }

            // Invoice Logic
            function updateRowRate(selectElem) {
                const row = selectElem.closest('tr');
                const rateInput = row.querySelector('.rate-input');
                const selectedOption = selectElem.options[selectElem.selectedIndex];

                if (selectedOption && selectedOption.dataset.price) {
                    rateInput.value = selectedOption.dataset.price;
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
                        <option value="Sikko Organic Neem Oil" data-price="450.00">Sikko Organic Neem Oil</option>
                        <option value="Sikko Bio Pesticide" data-price="680.00">Sikko Bio Pesticide (Beauveria)</option>
                        <option value="Sikko Organic Humic Acid" data-price="520.00">Sikko Organic Humic Acid</option>
                        <option value="Sikko Trichoderma Viride" data-price="380.00">Sikko Trichoderma Viride</option>
                        <option value="Sikko Organic Growth Promoter" data-price="750.00">Sikko Organic Growth Promoter</option>
                    </select>
                </td>
                <td class="col-rate"><input type="number" class="align-right rate-input" value="0.00" oninput="calculateRowTotal(this)" step="0.01"></td>
                <td class="col-qty"><input type="number" class="align-center qty-input" value="1" oninput="calculateRowTotal(this)" min="1"></td>
                <td class="col-total row-total">0.00</td>
            `;
                tbody.appendChild(tr);
            }

            function generatePDF() {
                if (typeof html2pdf === 'undefined') {
                    alert('PDF library is still loading. Please check your internet connection and try again.');
                    return;
                }

                const pdfTemplate = document.getElementById('pdf-invoice-template');

                // Create a clone to prevent modifying the original template
                const clone = pdfTemplate.cloneNode(true);
                clone.id = 'pdf-invoice-clone';
                clone.style.display = 'block';
                clone.style.position = 'absolute';

                // Move it far off-screen horizontally so the user doesn't see it
                clone.style.left = '-9999px';
                // Align it to the current scroll position vertically so html2canvas doesn't clip it as out-of-viewport
                clone.style.top = window.scrollY + 'px';
                clone.style.zIndex = '1';

                // Fix image relative URLs by making them absolute to ensure they load
                const images = clone.querySelectorAll('img');
                images.forEach(img => {
                    img.src = img.src;
                });

                // Append the clone to the document body for rendering
                document.body.appendChild(clone);

                const opt = {
                    margin: 0.2,
                    filename: 'Sikko_Proforma_Invoice.pdf',
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: { scale: 2, useCORS: true, allowTaint: true },
                    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
                };

                // Generate PDF using the attached clone element
                try {
                    html2pdf().set(opt).from(clone).save().then(() => {
                        // Clean up the clone after PDF is generated
                        document.body.removeChild(clone);
                    }).catch(err => {
                        console.error(err);
                        alert('An error occurred while generating the PDF. Please try Print instead.');
                        document.body.removeChild(clone);
                    });
                } catch (err) {
                    console.error(err);
                    alert('An error occurred. Make sure you are connected to the internet.');
                    if (document.body.contains(clone)) {
                        document.body.removeChild(clone);
                    }
                }
            }

            function toggleProductView(viewType) {
                const tableBtn = document.getElementById('btn-table-view');
                const cardBtn = document.getElementById('btn-card-view');
                const tableView = document.getElementById('product-table-view');
                const cardView = document.getElementById('product-card-view');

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

            // Customer Edit Logic
            let currentEditingCustomerRow = null;

            function openEditCustomerModal(btn) {
                const row = btn.closest('tr');
                currentEditingCustomerRow = row;

                const cells = row.querySelectorAll('td');
                const name = cells[0].textContent.trim();
                const phone = cells[1].textContent.trim();
                const email = cells[2].textContent.trim();
                const gst = cells[3].textContent.trim();
                const city = cells[4].textContent.trim();

                document.getElementById('edit-customer-name').value = name;
                document.getElementById('edit-customer-phone').value = phone;
                document.getElementById('edit-customer-email').value = email;
                document.getElementById('edit-customer-gst').value = gst;
                document.getElementById('edit-customer-city').value = city;

                document.getElementById('edit-customer-modal').classList.add('show');
            }

            function closeEditCustomerModal() {
                document.getElementById('edit-customer-modal').classList.remove('show');
                currentEditingCustomerRow = null;
            }

            function saveCustomerEdit() {
                if (!currentEditingCustomerRow) return;

                const name = document.getElementById('edit-customer-name').value;
                const phone = document.getElementById('edit-customer-phone').value;
                const email = document.getElementById('edit-customer-email').value;
                const gst = document.getElementById('edit-customer-gst').value;
                const city = document.getElementById('edit-customer-city').value;

                const cells = currentEditingCustomerRow.querySelectorAll('td');
                cells[0].textContent = name;
                cells[1].textContent = phone;
                cells[2].textContent = email;
                cells[3].textContent = gst;
                cells[4].textContent = city;

                closeEditCustomerModal();
            }

            document.addEventListener('DOMContentLoaded', () => {
                const customerEditBtns = document.querySelectorAll('#view-customers .btn-edit');
                customerEditBtns.forEach(btn => {
                    btn.addEventListener('click', function () {
                        openEditCustomerModal(this);
                    });
                });
            });
        

            function openCategoryModal(e, modalId) {
                if (e) e.preventDefault();
                const modal = document.getElementById(modalId);
                if (!modal) return;
                modal.style.display = 'flex';
                // Small delay to allow display:flex to apply before adding opacity class for transition
                setTimeout(() => {
                    modal.classList.add('show');
                }, 10);
            }

            function closeCategoryModal(modalId) {
                const modal = document.getElementById(modalId);
                if (!modal) return;
                modal.classList.remove('show');
                setTimeout(() => {
                    modal.style.display = 'none';
                }, 300); // match CSS transition time
            }

            // Close when clicking outside for any modal
            window.addEventListener('click', function (event) {
                if (event.target.classList.contains('organic-modal-overlay')) {
                    const activeModal = event.target;
                    activeModal.classList.remove('show');
                    setTimeout(() => {
                        activeModal.style.display = 'none';
                    }, 300);
                }
            });

            // Backwards compatibility for the first modal
            function closeOrganicModal() {
                closeCategoryModal('organic-details-modal');
            }
            function openOrganicModal(e) {
                openCategoryModal(e, 'organic-details-modal');
            }
        
