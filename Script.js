// ============================================
// DATA MANAGEMENT & SESSION
// ============================================

const DB = {
    currentUser: null,
    books: [
        { id: 'B001', title: 'The Last Lesson', author: 'Alphonse Daudet', genre: 'Story', available: true, price: 250, image: '', borrowCount: 5 },
        { id: 'B002', title: 'The Lion King', author: 'Kalki', genre: 'Fiction', available: false, price: 300, image: '', borrowCount: 8 },
        { id: 'B003', title: 'Freedom', author: 'G.B.Shaw', genre: 'Non Fiction', available: true, price: 280, image: '', borrowCount: 3 },
        { id: 'B004', title: 'The Guide', author: 'R.K Narayan', genre: 'Classics', available: true, price: 350, image: '', borrowCount: 7 },
        { id: 'B005', title: 'The Far Field', author: 'Madhuri Vijay', genre: 'Fiction', available: false, price: 320, image: '', borrowCount: 4 },
        { id: 'B006', title: 'War and Peace', author: 'Leo Tolstoy', genre: 'Historical', available: true, price: 400, image: '', borrowCount: 12 },
        { id: 'B007', title: 'Paper Moon', author: 'Rehana Munir', genre: 'Fiction', available: true, price: 290, image: '', borrowCount: 2 },
        { id: 'B008', title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', available: true, price: 310, image: '', borrowCount: 9 },
        { id: 'B009', title: 'Brave New World', author: 'Aldous Huxley', genre: 'Dystopian', available: false, price: 340, image: '', borrowCount: 6 },
        { id: 'B010', title: 'Going Places', author: 'A.R Barton', genre: 'Historical', available: true, price: 270, image: '', borrowCount: 3 }
    ],
    members: [
        { id: 'M001', name: 'Suraj', email: 'suraj@gmail.com', password: 'pass123', phone: '9708631234', role: 'member' },
        { id: 'M002', name: 'Subu', email: 'subu1@gmail.com', password: 'pass123', phone: '2345678901', role: 'member' },
        { id: 'M003', name: 'Amit', email: 'amit2@gmail.com', password: 'pass123', phone: '3456789012', role: 'member' }
    ],
    borrows: [
        { id: 1, bookId: 'B001', memberId: 'M001', borrowDate: '2024-11-15', dueDate: '2024-11-29', returnDate: '2024-11-30', isLate: true, lateFee: 25 },
        { id: 2, bookId: 'B003', memberId: 'M002', borrowDate: '2024-12-01', dueDate: '2024-12-15', returnDate: null, isLate: false, lateFee: 0 },
        { id: 3, bookId: 'B004', memberId: 'M001', borrowDate: '2024-12-05', dueDate: '2024-12-19', returnDate: null, isLate: false, lateFee: 0 }
    ],
    purchases: [
        { id: 'P001', memberId: 'M001', bookId: 'B008', date: '2024-12-01', price: 310, status: 'Delivered' },
        { id: 'P002', memberId: 'M002', bookId: 'B002', date: '2024-12-03', price: 300, status: 'Processing' }
    ],
    fines: [
        { id: 'F001', memberId: 'M001', amount: 25, reason: 'Late Return', date: '2024-11-30', status: 'Pending', dueDate: '2024-12-10' },
        { id: 'F002', memberId: 'M003', amount: 15, reason: 'Late Return', date: '2024-11-20', status: 'Paid', dueDate: '2024-11-25' }
    ],
    // Study tables data
    studyTables: []
};

// Initialize 20 study tables
(function initStudyTables() {
    // Example: one occupied, rest free
    DB.studyTables = [
        { id: 'T001', available: true, bookedBy: null, bookedUntil: null, duration: 0 },
        { id: 'T002', available: true, bookedBy: null, bookedUntil: null, duration: 0 },
        { id: 'T003', available: false, bookedBy: 'M001', bookedUntil: '2025-12-12', duration: 2 },
        { id: 'T004', available: true, bookedBy: null, bookedUntil: null, duration: 0 },
        { id: 'T005', available: true, bookedBy: null, bookedUntil: null, duration: 0 }
    ];
    while (DB.studyTables.length < 20) {
        const nextId = 'T' + String(DB.studyTables.length + 1).padStart(3, '0');
        DB.studyTables.push({ id: nextId, available: true, bookedBy: null, bookedUntil: null, duration: 0 });
    }
})();

// Load user from localStorage
function loadSession() {
    const saved = localStorage.getItem('libraryhub_user');
    if (saved) {
        const user = JSON.parse(saved);
        loginWithUser(user);
    }
}

function saveSession(user) {
    localStorage.setItem('libraryhub_user', JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem('libraryhub_user');
    DB.currentUser = null;
}

// Auth Tab Switching
function switchAuthTab(tab) {
    document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';

    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

// Login & Register
function performLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const userType = document.getElementById('userType').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    if (userType === 'admin') {
        if (email === 'admin@library.com' && password === 'admin123') {
            const user = { id: 'ADMIN', name: 'Administrator', email, role: 'admin' };
            loginWithUser(user);
            if (rememberMe) saveSession(user);
        } else {
            alert('Invalid admin credentials');
        }
    } else {
        const member = DB.members.find(m => m.email === email && m.password === password);
        if (member) {
            const user = { id: member.id, name: member.name, email, role: 'member' };
            loginWithUser(user);
            if (rememberMe) saveSession(user);
        } else {
            alert('Invalid email or password');
        }
    }
}

function performRegister() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regConfirm').value;

    if (!name || !email || !phone || !password) {
        alert('Please fill all fields');
        return;
    }

    if (password !== confirm) {
        alert('Passwords do not match');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }

    if (DB.members.find(m => m.email === email)) {
        alert('Email already registered');
        return;
    }

    const newId = 'M' + (Math.max(...DB.members.map(m => parseInt(m.id.slice(1)))) + 1).toString().padStart(3, '0');

    DB.members.push({
        id: newId,
        name,
        email,
        password,
        phone,
        role: 'member'
    });

    alert(`✅ Registration successful!\nYour Member ID: ${newId}\n\nPlease login with your email and password.`);
    switchAuthTab('login');
    document.getElementById('loginEmail').value = email;
    document.getElementById('loginPassword').value = '';
}

function loginWithUser(user) {
    DB.currentUser = user;
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'flex';

    document.getElementById('userName').textContent = user.name;
    document.getElementById('userRole').textContent = user.role === 'admin' ? 'Administrator' : 'Member';
    document.getElementById('userAvatarIcon').textContent = user.name[0].toUpperCase();

    if (user.role === 'admin') {
        document.getElementById('adminNavItem').style.display = 'block';
    } else {
        document.getElementById('adminNavItem').style.display = 'none';
    }

    loadDashboard();
}

function performLogout() {
    if (confirm('Are you sure you want to logout?')) {
        clearSession();
        document.getElementById('appContainer').style.display = 'none';
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('userType').value = 'member';
    }
}

// Navigation
function switchNav(event) {
    const tab = event.currentTarget.dataset.tab;

    if (tab === 'admin' && DB.currentUser.role !== 'admin') {
        alert('Access Denied: Admin only');
        return;
    }

    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    event.currentTarget.classList.add('active');

    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(tab).classList.add('active');

    if (tab === 'dashboard') loadDashboard();
    else if (tab === 'books') loadBooks();
    else if (tab === 'myborrow') loadMyBorrows();
    else if (tab === 'return') loadReturnBooks();
    else if (tab === 'bookstore') loadBookStore();
    else if (tab === 'fines') loadFines();
    else if (tab === 'payment') loadPayment();
    else if (tab === 'history') loadHistory();
    else if (tab === 'admin') loadAdminPanel();
    else if (tab === 'study-tables') loadStudyTables();
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('hidden');
}

// ============================================
// DASHBOARD
// ============================================

function loadDashboard() {
    const user = DB.currentUser;
    const userBorrows = DB.borrows.filter(b => b.memberId === user.id);
    const userFines = DB.fines.filter(f => f.memberId === user.id);
    const userPurchases = DB.purchases.filter(p => p.memberId === user.id);

    const activeBorrows = userBorrows.filter(b => !b.returnDate).length;
    const totalFines = userFines.reduce((sum, f) => sum + f.amount, 0);

    document.getElementById('statsGrid').innerHTML = `
        <div class="stat-card">
            <div class="stat-label">Active Borrows</div>
            <div class="stat-value">${activeBorrows}</div>
            <div class="stat-change">+2 this month</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Outstanding Fines</div>
            <div class="stat-value">₹${totalFines}</div>
            <div class="stat-change">2 pending</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Books Purchased</div>
            <div class="stat-value">${userPurchases.length}</div>
            <div class="stat-change">Total spent: ₹${userPurchases.reduce((s, p) => s + p.price, 0)}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Member Since</div>
            <div class="stat-value">2024</div>
            <div class="stat-change">Active member</div>
        </div>
    `;

    const activities = userBorrows.slice(-5).reverse().map(b => {
        const book = DB.books.find(book => book.id === b.bookId);
        const activity = b.returnDate ? `Returned: ${book.title}` : `Borrowed: ${book.title}`;
        const status = b.returnDate ? 'Completed' : 'Active';
        return `
            <tr>
                <td>${b.returnDate || b.borrowDate}</td>
                <td>${activity}</td>
                <td>${book.title}</td>
                <td><span class="badge ${b.returnDate ? 'badge-success' : 'badge-pending'}">${status}</span></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#recentActivityTable tbody').innerHTML = activities || '<tr><td colspan="4" style="text-align: center;">No activities</td></tr>';
}

// ============================================
// BOOKS
// ============================================

function loadBooks() {
    // All books are global; any newly added book is visible to all users
    displayBooks(DB.books);
}

function filterBooks() {
    const search = document.getElementById('bookSearch').value.toLowerCase();
    const genre = document.getElementById('genreFilter').value;

    const filtered = DB.books.filter(b => {
        const matchSearch = b.title.toLowerCase().includes(search) || b.author.toLowerCase().includes(search);
        const matchGenre = !genre || b.genre === genre;
        return matchSearch && matchGenre;
    });

    displayBooks(filtered);
}

function displayBooks(books) {
    const html = books.map(book => `
        <div class="card">
            <div class="book-image-container">
                ${book.image
                    ? `<img src="${book.image}" alt="${book.title}">`
                    : `<div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 80px;">📚</div>`}
            </div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">${book.author}</div>
                <div class="book-meta">
                    <span>${book.genre}</span>
                    <span>₹${book.price}</span>
                </div>
                <span class="badge ${book.available ? 'badge-available' : 'badge-unavailable'}">
                    ${book.available ? 'Available' : 'Unavailable'}
                </span>
            </div>
            <button class="btn btn-primary" style="width: 100%; margin-top: 15px;"
                onclick="openBorrowModal('${book.id}')" ${!book.available ? 'disabled' : ''}>
                ${book.available ? '📖 Borrow' : 'Not Available'}
            </button>
        </div>
    `).join('');

    document.getElementById('booksGrid').innerHTML = html ||
        '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-light);">No books found</div>';
}

// ============================================
// BORROW & RETURN
// ============================================

let selectedBookId = null;

function openBorrowModal(bookId) {
    selectedBookId = bookId;
    const book = DB.books.find(b => b.id === bookId);
    document.getElementById('borrowModalBody').innerHTML = `
        <div>
            <div style="padding: 20px; background: var(--light); border-radius: 8px; margin-bottom: 20px;">
                <div style="font-size: 14px; margin: 8px 0;"><strong>Title:</strong> ${book.title}</div>
                <div style="font-size: 14px; margin: 8px 0;"><strong>Author:</strong> ${book.author}</div>
                <div style="font-size: 14px; margin: 8px 0;"><strong>Genre:</strong> ${book.genre}</div>
                <div style="font-size: 14px; margin: 8px 0;"><strong>Rental:</strong> ₹50 per 14 days</div>
            </div>
        </div>
    `;
    document.getElementById('borrowModal').classList.add('active');
}

function closeBorrowModal() {
    document.getElementById('borrowModal').classList.remove('active');
}

function confirmBorrow() {
    const duration = parseInt(document.getElementById('borrowDuration').value);
    const borrowDate = new Date();
    const dueDate = new Date(borrowDate.getTime() + duration * 24 * 60 * 60 * 1000);

    const newBorrow = {
        id: DB.borrows.length + 1,
        bookId: selectedBookId,
        memberId: DB.currentUser.id,
        borrowDate: borrowDate.toISOString().split('T')[0],
        dueDate: dueDate.toISOString().split('T')[0],
        returnDate: null,
        isLate: false,
        lateFee: 0
    };

    DB.borrows.push(newBorrow);
    DB.books.find(b => b.id === selectedBookId).available = false;

    alert(`✅ Book borrowed successfully!\nDue Date: ${newBorrow.dueDate}`);
    closeBorrowModal();
    loadBooks();
    loadMyBorrows();
}

function loadMyBorrows() {
    const userBorrows = DB.borrows.filter(b => b.memberId === DB.currentUser.id && !b.returnDate);

    const html = userBorrows.map(borrow => {
        const book = DB.books.find(b => b.id === borrow.bookId);
        const dueDate = new Date(borrow.dueDate);
        const today = new Date();
        const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        const isOverdue = daysLeft < 0;

        return `
            <tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${borrow.borrowDate}</td>
                <td>${borrow.dueDate}</td>
                <td style="color: ${isOverdue ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                    ${isOverdue ? `Overdue by ${Math.abs(daysLeft)} days` : `${daysLeft} days left`}
                </td>
                <td><span class="badge badge-pending">Active</span></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#myBorrowsTable tbody').innerHTML = html ||
        '<tr><td colspan="6" style="text-align: center;">No active borrows</td></tr>';
}

function loadReturnBooks() {
    const userBorrows = DB.borrows.filter(b => b.memberId === DB.currentUser.id && !b.returnDate);

    const html = userBorrows.map(borrow => {
        const book = DB.books.find(b => b.id === borrow.bookId);
        const dueDate = new Date(borrow.dueDate);
        const today = new Date();
        const daysLate = Math.max(0, Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)));

        return `
            <tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${borrow.dueDate}</td>
                <td style="color: ${daysLate > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                    ${daysLate > 0 ? daysLate : '0'}
                </td>
                <td><button class="btn btn-sm btn-success" onclick="openReturnModal(${borrow.id})">Return</button></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#returnBooksTable tbody').innerHTML = html ||
        '<tr><td colspan="5" style="text-align: center;">No books to return</td></tr>';
}

let selectedBorrowId = null;

function openReturnModal(borrowId) {
    selectedBorrowId = borrowId;
    const borrow = DB.borrows.find(b => b.id === borrowId);
    const book = DB.books.find(b => b.id === borrow.bookId);
    const dueDate = new Date(borrow.dueDate);
    const today = new Date();
    const daysLate = Math.max(0, Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)));
    const lateFine = daysLate * 5;

    document.getElementById('returnModalBody').innerHTML = `
        <div style="padding: 20px; background: var(--light); border-radius: 8px; margin-bottom: 20px;">
            <div style="font-size: 14px; margin: 8px 0;"><strong>Title:</strong> ${book.title}</div>
            <div style="font-size: 14px; margin: 8px 0;"><strong>Due Date:</strong> ${borrow.dueDate}</div>
            <div style="font-size: 14px; margin: 8px 0; color: ${daysLate > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                <strong>Days Late:</strong> ${daysLate} days
            </div>
            <div style="font-size: 14px; margin: 8px 0; color: var(--danger); font-weight: 600;">
                <strong>Late Fine:</strong> ₹${lateFine} (₹5/day)
            </div>
        </div>
    `;
    document.getElementById('returnModal').classList.add('active');
}

function closeReturnModal() {
    document.getElementById('returnModal').classList.remove('active');
}

function confirmReturn() {
    const condition = document.getElementById('bookCondition').value;
    const borrow = DB.borrows.find(b => b.id === selectedBorrowId);
    const dueDate = new Date(borrow.dueDate);
    const today = new Date();
    const daysLate = Math.max(0, Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)));
    const lateFine = daysLate * 5 + (condition === 'damaged' ? 100 : 0);

    borrow.returnDate = today.toISOString().split('T')[0];
    borrow.isLate = daysLate > 0;
    borrow.lateFee = lateFine;

    DB.books.find(b => b.id === borrow.bookId).available = true;

    if (lateFine > 0) {
        DB.fines.push({
            id: 'F' + (Math.max(...DB.fines.map(f => parseInt(f.id.slice(1)))) + 1).toString().padStart(3, '0'),
            memberId: borrow.memberId,
            amount: lateFine,
            reason: 'Late Return' + (condition === 'damaged' ? ' + Damage' : ''),
            date: today.toISOString().split('T')[0],
            status: 'Pending',
            dueDate: today.toISOString().split('T')[0]
        });
    }

    alert(`✅ Book returned!\n\nFine Charged: ₹${lateFine}`);
    closeReturnModal();
    loadReturnBooks();
    loadMyBorrows();
    loadFines();
}

// ============================================
// BOOK STORE
// ============================================

function loadBookStore() {
    const html = DB.books.map(book => `
        <div class="card">
            <div class="book-image-container">
                ${book.image
                    ? `<img src="${book.image}" alt="${book.title}">`
                    : `<div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 80px;">📚</div>`}
            </div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">${book.author}</div>
                <div style="font-size: 16px; font-weight: 700; color: var(--primary); margin: 10px 0;">₹${book.price}</div>
            </div>
            <button class="btn btn-success" style="width: 100%; margin-top: 15px;" onclick="addToCart('${book.id}')">🛒 Add to Cart</button>
        </div>
    `).join('');

    document.getElementById('storeGrid').innerHTML = html;
}

function filterStoreBooks() {
    const search = document.getElementById('storeSearch').value.toLowerCase();
    const filtered = DB.books.filter(b => b.title.toLowerCase().includes(search) || b.author.toLowerCase().includes(search));

    const html = filtered.map(book => `
        <div class="card">
            <div class="book-image-container">
                ${book.image
                    ? `<img src="${book.image}" alt="${book.title}">`
                    : `<div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 80px;">📚</div>`}
            </div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">${book.author}</div>
                <div style="font-size: 16px; font-weight: 700; color: var(--primary); margin: 10px 0;">₹${book.price}</div>
            </div>
            <button class="btn btn-success" style="width: 100%; margin-top: 15px;" onclick="addToCart('${book.id}')">🛒 Add to Cart</button>
        </div>
    `).join('');

    document.getElementById('storeGrid').innerHTML = html;
}

function addToCart(bookId) {
    const book = DB.books.find(b => b.id === bookId);
    if (!DB.purchases.find(p => p.bookId === bookId && p.memberId === DB.currentUser.id && p.status === 'Cart')) {
        DB.purchases.push({
            id: 'P' + Date.now(),
            memberId: DB.currentUser.id,
            bookId,
            date: new Date().toISOString().split('T')[0],
            price: book.price,
            status: 'Cart'
        });
        alert(`✅ "${book.title}" added to cart!`);
    } else {
        alert('Already in cart!');
    }
}

// ============================================
// FINES
// ============================================

function loadFines() {
    const userFines = DB.fines.filter(f => f.memberId === DB.currentUser.id);
    const totalFines = userFines.reduce((sum, f) => sum + f.amount, 0);
    const paidFines = userFines.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.amount, 0);
    const pendingFines = userFines.filter(f => f.status === 'Pending').reduce((sum, f) => sum + f.amount, 0);

    document.getElementById('totalFinesDue').textContent = '₹' + totalFines;
    document.getElementById('finesPaid').textContent = '₹' + paidFines;
    document.getElementById('outstandingFines').textContent = '₹' + pendingFines;

    const html = userFines.map(fine => `
        <tr>
            <td>${fine.id}</td>
            <td>${fine.reason}</td>
            <td style="font-weight: 600;">₹${fine.amount}</td>
            <td>${fine.date}</td>
            <td><span class="badge ${fine.status === 'Paid' ? 'badge-success' : 'badge-pending'}">${fine.status}</span></td>
            <td>${fine.status === 'Pending'
                ? '<button class="btn btn-sm btn-primary" onclick="switchNav({currentTarget: {dataset: {tab: \'payment\'}}})">Pay</button>'
                : 'Paid'}</td>
        </tr>
    `).join('');

    document.querySelector('#finesTable tbody').innerHTML = html ||
        '<tr><td colspan="6" style="text-align: center;">No fines</td></tr>';
}

// ============================================
// PAYMENT
// ============================================

function loadPayment() {
    const userFines = DB.fines
        .filter(f => f.memberId === DB.currentUser.id && f.status === 'Pending')
        .reduce((sum, f) => sum + f.amount, 0);
    const cartPurchases = DB.purchases
        .filter(p => p.memberId === DB.currentUser.id && p.status === 'Cart')
        .reduce((sum, p) => sum + p.price, 0);
    const total = userFines + cartPurchases;

    document.getElementById('payLateFines').textContent = '₹' + userFines;
    document.getElementById('payBookstoreCost').textContent = '₹' + cartPurchases;
    document.getElementById('payTotalAmount').textContent = '₹' + total;
}

function updatePaymentUI() {
    const method = document.getElementById('paymentMethod').value;
    document.getElementById('cardPayment').style.display = method === 'card' ? 'block' : 'none';
    document.getElementById('upiPayment').style.display = method === 'upi' ? 'block' : 'none';
}

function processPayment() {
    const total = parseInt(document.getElementById('payTotalAmount').textContent.replace('₹', ''));
    if (total === 0) {
        alert('No amount due');
        return;
    }

    // Mark fines as paid
    DB.fines
        .filter(f => f.memberId === DB.currentUser.id && f.status === 'Pending')
        .forEach(f => {
            f.status = 'Paid';
            f.dueDate = new Date().toISOString().split('T')[0];
        });

    // Mark purchases as processing
    DB.purchases
        .filter(p => p.memberId === DB.currentUser.id && p.status === 'Cart')
        .forEach(p => {
            p.status = 'Processing';
            p.date = new Date().toISOString().split('T')[0];
        });

    alert(`✅ Payment Successful!\n\nAmount: ₹${total}\nTransaction ID: TXN${Math.random().toString().slice(2, 11)}`);
    loadPayment();
    loadFines();
    loadHistory();
}

// ============================================
// HISTORY
// ============================================

function loadHistory() {
    const userBorrows = DB.borrows.filter(b => b.memberId === DB.currentUser.id);
    const borrowHtml = userBorrows.map(b => {
        const book = DB.books.find(book => book.id === b.bookId);
        return `
            <tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${b.borrowDate}</td>
                <td>${b.returnDate || '-'}</td>
                <td>₹${b.lateFee}</td>
                <td><span class="badge ${b.returnDate ? 'badge-success' : 'badge-pending'}">
                    ${b.returnDate ? 'Completed' : 'Active'}
                </span></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#historyBorrowTable tbody').innerHTML = borrowHtml ||
        '<tr><td colspan="6" style="text-align: center;">No borrow history</td></tr>';

    const userPurchases = DB.purchases.filter(p => p.memberId === DB.currentUser.id && p.status !== 'Cart');
    const purchaseHtml = userPurchases.map(p => {
        const book = DB.books.find(b => b.id === p.bookId);
        return `
            <tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>₹${p.price}</td>
                <td>${p.date}</td>
                <td><span class="badge ${p.status === 'Delivered' ? 'badge-success' : 'badge-processing'}">${p.status}</span></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#historyPurchaseTable tbody').innerHTML = purchaseHtml ||
        '<tr><td colspan="5" style="text-align: center;">No purchase history</td></tr>';
}

// ============================================
// ADMIN PANEL
// ============================================

function loadAdminPanel() {
    // Members Overview
    const membersHtml = DB.members.map(m => {
        const memberBorrows = DB.borrows.filter(b => b.memberId === m.id);
        const totalFines = DB.fines.filter(f => f.memberId === m.id).reduce((sum, f) => sum + f.amount, 0);
        const lastActivity = DB.borrows.filter(b => b.memberId === m.id).length > 0
            ? DB.borrows.filter(b => b.memberId === m.id).sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))[0].borrowDate
            : '-';

        return `
            <tr>
                <td>${m.id}</td>
                <td>${m.name}</td>
                <td>${m.email}</td>
                <td>${memberBorrows.filter(b => !b.returnDate).length}/${memberBorrows.length}</td>
                <td>₹${totalFines}</td>
                <td>${lastActivity}</td>
                <td><button class="btn btn-sm btn-primary" onclick="viewMemberDetails('${m.id}')">View</button></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#adminMembersTable tbody').innerHTML = membersHtml;

    // Books Inventory
    const booksHtml = DB.books.map(b => {
        const borrowedBy = DB.borrows.find(br => br.bookId === b.id && !br.returnDate);
        return `
            <tr>
                <td>${b.id}</td>
                <td>${b.title}</td>
                <td>${b.author}</td>
                <td>${b.borrowCount}</td>
                <td><span class="badge ${b.available ? 'badge-available' : 'badge-unavailable'}">${b.available ? 'Available' : 'Borrowed'}</span></td>
                <td>${borrowedBy ? borrowedBy.memberId : '-'}</td>
                <td><button class="btn btn-sm btn-danger" onclick="deleteBook('${b.id}')">Delete</button></td>
            </tr>
        `;
    }).join('');

    document.querySelector('#adminBooksTable tbody').innerHTML = booksHtml;

    // Study Tables Management
    const tablesHtml = DB.studyTables.map(table => {
        const member = DB.members.find(m => m.id === table.bookedBy);
        return `
            <tr>
                <td>${table.id}</td>
                <td><span class="badge ${table.available ? 'badge-available' : 'badge-unavailable'}">
                    ${table.available ? 'Available' : 'Occupied'}
                </span></td>
                <td>${table.bookedBy ? (member ? member.name : table.bookedBy) : '-'}</td>
                <td>${table.bookedUntil || '-'}</td>
                <td>
                    ${!table.available ? `<button class="btn btn-sm btn-danger" onclick="releaseTable('${table.id}')">Release</button>` : ''}
                </td>
            </tr>
        `;
    }).join('');

    const adminTablesBody = document.querySelector('#adminTablesTable tbody');
    if (adminTablesBody) {
        adminTablesBody.innerHTML = tablesHtml ||
            '<tr><td colspan="5" style="text-align:center;color:var(--text-light);">No table bookings</td></tr>';
    }

    // Transactions
    const transactions = [];
    DB.borrows.forEach(b => {
        const book = DB.books.find(bk => bk.id === b.bookId);
        const member = DB.members.find(m => m.id === b.memberId);
        transactions.push({
            member: member.name,
            type: 'Borrow',
            book: book.title,
            date: b.borrowDate,
            details: `Due: ${b.dueDate}`
        });
        if (b.returnDate) {
            transactions.push({
                member: member.name,
                type: 'Return',
                book: book.title,
                date: b.returnDate,
                details: `Late Fee: ₹${b.lateFee}`
            });
        }
    });
    DB.fines.forEach(f => {
        const member = DB.members.find(m => m.id === f.memberId);
        transactions.push({
            member: member.name,
            type: 'Fine',
            book: f.reason,
            date: f.date,
            details: `₹${f.amount} - ${f.status}`
        });
    });

    const transactionsHtml = transactions.slice(-20).reverse().map(t => `
        <tr>
            <td>${t.member}</td>
            <td><span class="badge ${t.type === 'Borrow' ? 'badge-pending' : t.type === 'Return' ? 'badge-success' : 'badge-danger'}">${t.type}</span></td>
            <td>${t.book}</td>
            <td>${t.date}</td>
            <td>${t.details}</td>
        </tr>
    `).join('');

    document.querySelector('#adminTransactionsTable tbody').innerHTML = transactionsHtml;
}

function viewMemberDetails(memberId) {
    const member = DB.members.find(m => m.id === memberId);
    const borrows = DB.borrows.filter(b => b.memberId === memberId);
    const fines = DB.fines.filter(f => f.memberId === memberId);
    const purchases = DB.purchases.filter(p => p.memberId === memberId);

    let html = `
        <div style="margin-bottom: 20px;">
            <h3 style="margin-bottom: 10px;">Member Information</h3>
            <div style="background: var(--light); padding: 15px; border-radius: 8px;">
                <p style="margin: 5px 0;"><strong>ID:</strong> ${member.id}</p>
                <p style="margin: 5px 0;"><strong>Name:</strong> ${member.name}</p>
                <p style="margin: 5px 0;"><strong>Email:</strong> ${member.email}</p>
                <p style="margin: 5px 0;"><strong>Phone:</strong> ${member.phone}</p>
            </div>
        </div>

        <div style="margin-bottom: 20px;">
            <h3 style="margin-bottom: 10px;">Borrow History (${borrows.length})</h3>
            <div style="background: var(--light); padding: 15px; border-radius: 8px; max-height: 200px; overflow-y: auto;">
                ${borrows.map(b => {
                    const book = DB.books.find(bk => bk.id === b.bookId);
                    return `<p style="margin: 5px 0; font-size: 13px;">• ${book.title} (${b.borrowDate} - ${b.returnDate || 'Active'})</p>`;
                }).join('')}
            </div>
        </div>

        <div style="margin-bottom: 20px;">
            <h3 style="margin-bottom: 10px;">Fines (₹${fines.reduce((s, f) => s + f.amount, 0)})</h3>
            <div style="background: var(--light); padding: 15px; border-radius: 8px; max-height: 200px; overflow-y: auto;">
                ${fines.map(f => `<p style="margin: 5px 0; font-size: 13px;">• ₹${f.amount} - ${f.reason} (${f.status})</p>`).join('') ||
                '<p style="font-size: 13px; color: var(--text-light);">No fines</p>'}
            </div>
        </div>

        <div>
            <h3 style="margin-bottom: 10px;">Purchases (${purchases.length})</h3>
            <div style="background: var(--light); padding: 15px; border-radius: 8px; max-height: 200px; overflow-y: auto;">
                ${purchases.map(p => {
                    const book = DB.books.find(bk => bk.id === p.bookId);
                    return `<p style="margin: 5px 0; font-size: 13px;">• ${book.title} - ₹${p.price} (${p.status})</p>`;
                }).join('') || '<p style="font-size: 13px; color: var(--text-light);">No purchases</p>'}
            </div>
        </div>
    `;

    document.getElementById('memberDetailsBody').innerHTML = html;
    document.getElementById('memberDetailsModal').classList.add('active');
}

function closeMemberDetailsModal() {
    document.getElementById('memberDetailsModal').classList.remove('active');
}

function showAddBookModal() {
    document.getElementById('addBookModal').classList.add('active');
}

function closeAddBookModal() {
    document.getElementById('addBookModal').classList.remove('active');
}

function addNewBook() {
    const id = document.getElementById('newBookId').value;
    const title = document.getElementById('newBookTitle').value;
    const author = document.getElementById('newBookAuthor').value;
    const genre = document.getElementById('newBookGenre').value;
    const price = parseInt(document.getElementById('newBookPrice').value);
    const image = document.getElementById('newBookImage').value;

    if (!id || !title || !author || !genre || !price) {
        alert('Please fill required fields');
        return;
    }

    DB.books.push({ id, title, author, genre, available: true, price, image, borrowCount: 0 });
    alert('✅ Book added successfully!');
    closeAddBookModal();
    loadAdminPanel();

    document.getElementById('newBookId').value = '';
    document.getElementById('newBookTitle').value = '';
    document.getElementById('newBookAuthor').value = '';
    document.getElementById('newBookGenre').value = '';
    document.getElementById('newBookPrice').value = '';
    document.getElementById('newBookImage').value = '';
}

function showAddMemberModal() {
    document.getElementById('addMemberModal').classList.add('active');
}

function closeAddMemberModal() {
    document.getElementById('addMemberModal').classList.remove('active');
}

function addNewMember() {
    const name = document.getElementById('newMemberName').value;
    const email = document.getElementById('newMemberEmail').value;
    const phone = document.getElementById('newMemberPhone').value;
    const password = document.getElementById('newMemberPassword').value;

    if (!name || !email || !phone || !password) {
        alert('Please fill all fields');
        return;
    }

    if (DB.members.find(m => m.email === email)) {
        alert('Email already exists');
        return;
    }

    const id = 'M' + (Math.max(...DB.members.map(m => parseInt(m.id.slice(1)))) + 1).toString().padStart(3, '0');
    DB.members.push({ id, name, email, password, phone, role: 'member' });
    alert(`✅ Member added!\nID: ${id}`);
    closeAddMemberModal();
    loadAdminPanel();

    document.getElementById('newMemberName').value = '';
    document.getElementById('newMemberEmail').value = '';
    document.getElementById('newMemberPhone').value = '';
    document.getElementById('newMemberPassword').value = '';
}

function deleteBook(bookId) {
    if (confirm('Delete this book?')) {
        DB.books = DB.books.filter(b => b.id !== bookId);
        loadAdminPanel();
    }
}

function generateReport() {
    const totalMembers = DB.members.length;
    const totalBooks = DB.books.length;
    const totalBorrows = DB.borrows.length;
    const totalFines = DB.fines.reduce((sum, f) => sum + f.amount, 0);
    const availableBooks = DB.books.filter(b => b.available).length;

    alert('📊 LIBRARY REPORT\n\n' +
        `Total Members: ${totalMembers}\n` +
        `Total Books: ${totalBooks}\n` +
        `Available: ${availableBooks}\n` +
        `Total Borrows: ${totalBorrows}\n` +
        `Total Fines: ₹${totalFines}\n\n` +
        `Generated: ${new Date().toLocaleDateString()}`);
}

// ============================================
// STUDY TABLES / SEAT BOOKING
// ============================================

function loadStudyTables() {
    const availableCount = DB.studyTables.filter(t => t.available).length;
    const occupiedCount = DB.studyTables.filter(t => !t.available).length;
    const userBookings = DB.studyTables.filter(t => t.bookedBy === DB.currentUser.id).length;

    document.getElementById('availableTables').textContent = availableCount;
    document.getElementById('occupiedTables').textContent = occupiedCount;
    document.getElementById('userTableBookings').textContent = userBookings;

    displayStudyTables(DB.studyTables);
}

function displayStudyTables(tables) {
    const html = tables.map(table => {
        const isUsersTable = table.bookedBy === DB.currentUser.id;
        const statusClass = table.available ? 'badge-available' : 'badge-unavailable';
        const statusText = table.available ? 'Empty' : (isUsersTable ? 'Your Table' : 'Occupied');
        const bgColor = table.available ? '#dcfce7' : (isUsersTable ? '#dbeafe' : '#fee2e2');

        return `
            <div class="card" style="position:relative;">
                <div style="position:absolute;top:15px;right:15px;">
                    <span class="badge ${statusClass}" style="background:${bgColor};">${statusText}</span>
                </div>
                <div class="book-image-container"
                    style="height:200px;background:linear-gradient(135deg,${table.available ? '#10b981' : '#ef4444'} 0%, ${table.available ? '#059669' : '#dc2626'} 100%);">
                    <div style="font-size:64px;">🪑</div>
                </div>
                <div class="book-info">
                    <div class="book-title" style="font-size:24px;">Table ${table.id}</div>
                    ${!table.available ? `<div class="book-author">${table.bookedBy} • Until ${table.bookedUntil || 'N/A'}</div>` : ''}
                    <div style="margin:15px 0;font-size:16px;font-weight:700;color:var(--primary);">
                        ${table.available ? '₹50/hour' : 'Occupied'}
                    </div>
                </div>
                ${table.available ? `
                    <button class="btn btn-success" style="width:100%;" onclick="openTableModal('${table.id}')">Book Table</button>
                ` : ''}
            </div>
        `;
    }).join('');

    document.getElementById('studyTablesGrid').innerHTML = html;
}

let selectedTableId = null;

function openTableModal(tableId) {
    selectedTableId = tableId;
    const table = DB.studyTables.find(t => t.id === tableId);
    const duration = document.getElementById('tableDuration').value;
    const cost = duration * 50;

    document.getElementById('tableModalTitle').textContent = `Book Table ${table.id}`;
    document.getElementById('tableModalBody').innerHTML = `
        <div style="padding:20px;background:var(--light);border-radius:8px;margin-bottom:20px;">
            <div style="font-size:16px;margin:10px 0;font-weight:600;">Table ${table.id} - Available</div>
            <div style="display:flex;justify-content:space-between;margin:15px 0;font-size:14px;">
                <span>Duration:</span> <span id="selectedDuration">${duration} Hour${duration > 1 ? 's' : ''}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;color:var(--success);">
                <span>Total Cost:</span> <span id="modalTableCost">₹${cost}</span>
            </div>
        </div>
    `;

    document.getElementById('confirmTableBookingBtn').textContent = `Book Now (₹${cost})`;
    document.getElementById('tableModal').classList.add('active');
}

function closeTableModal() {
    document.getElementById('tableModal').classList.remove('active');
}

function confirmTableBooking() {
    const duration = parseInt(document.getElementById('tableDuration').value);
    const cost = duration * 50;
    const now = new Date();
    const bookedUntil = new Date(now.getTime() + duration * 60 * 60 * 1000).toISOString().split('T')[0];

    const table = DB.studyTables.find(t => t.id === selectedTableId);
    table.available = false;
    table.bookedBy = DB.currentUser.id;
    table.bookedUntil = bookedUntil;
    table.duration = duration;

    DB.fines.push({
        id: 'F' + (Math.max(0, ...DB.fines.map(f => parseInt(f.id.slice(1)))) + 1).toString().padStart(3, '0'),
        memberId: DB.currentUser.id,
        amount: cost,
        reason: `Table ${selectedTableId} Booking (${duration}h)`,
        date: now.toISOString().split('T')[0],
        status: 'Pending',
        dueDate: now.toISOString().split('T')[0]
    });

    alert(`Table ${selectedTableId} booked successfully! Cost: ₹${cost}`);
    closeTableModal();
    loadStudyTables();
    loadFines();
    loadPayment();
}

function updateTableBookingCost() {
    const duration = document.getElementById('tableDuration').value;
    const cost = duration * 50;
    document.getElementById('tableBookingCost').textContent = `₹${cost}`;
    if (selectedTableId) {
        const modalCostEl = document.getElementById('modalTableCost');
        const btn = document.getElementById('confirmTableBookingBtn');
        if (modalCostEl) modalCostEl.textContent = `₹${cost}`;
        if (btn) btn.textContent = `Book Now (₹${cost})`;
    }
}

function filterStudyTables() {
    const search = document.getElementById('tableSearch').value.toLowerCase();
    const filtered = DB.studyTables.filter(t =>
        t.id.toLowerCase().includes(search) ||
        (t.bookedBy && t.bookedBy.toLowerCase().includes(search))
    );
    displayStudyTables(filtered);
}

function refreshStudyTables() {
    DB.studyTables.forEach(table => {
        if (table.bookedUntil) {
            const bookedDate = new Date(table.bookedUntil);
            if (new Date() > bookedDate) {
                table.available = true;
                table.bookedBy = null;
                table.bookedUntil = null;
                table.duration = 0;
            }
        }
    });
    loadStudyTables();
}

function releaseTable(tableId) {
    const table = DB.studyTables.find(t => t.id === tableId);
    table.available = true;
    table.bookedBy = null;
    table.bookedUntil = null;
    table.duration = 0;
    loadAdminPanel();
    if (DB.currentUser.role === 'member') {
        loadStudyTables();
    }
}

// Initialize on page load
window.addEventListener('load', () => {
    loadSession();
});
