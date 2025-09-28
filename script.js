// Expense Tracker JavaScript

class ExpenseTracker {
    constructor() {
        this.apiUrl = 'https://expensetracker-production-1924.up.railway.app/api/expenses';
        this.expenses = [];
        this.filteredExpenses = [];
        this.isAscending = true;
        this.currentSortBy = 'createdAt';
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadExpenses();
    }

    bindEvents() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterExpenses();
            });
        }

        // Category filter
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filterExpenses();
            });
        }

        // Sort by
        const sortBy = document.getElementById('sortBy');
        if (sortBy) {
            sortBy.addEventListener('change', (e) => {
                this.currentSortBy = e.target.value;
                this.sortAndDisplayExpenses();
            });
        }

        // Create modal open/close
        const openBtn = document.getElementById('openCreateModalBtn');
        const closeBtn = document.getElementById('closeCreateModalBtn');
        const cancelBtn = document.getElementById('cancelCreateBtn');
        const modal = document.getElementById('createModal');
        const form = document.getElementById('createExpenseForm');

        if (openBtn) openBtn.addEventListener('click', () => this.openCreateModal());
        if (closeBtn) closeBtn.addEventListener('click', () => this.closeCreateModal());
        if (cancelBtn) cancelBtn.addEventListener('click', () => this.closeCreateModal());

        // Close when clicking outside dialog panel
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeCreateModal();
            });
        }

        // Form submit
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitCreateExpense();
            });
        }
    }

    async loadExpenses() {
        this.showLoading();
        this.hideError();
        this.hideEmpty();

        try {
            const response = await fetch(this.apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const expenses = await response.json();
            this.expenses = expenses || [];
            this.filteredExpenses = [...this.expenses];
            
            this.updateCategoryFilter();
            this.sortAndDisplayExpenses();
            this.updateStats();
            
        } catch (error) {
            console.error('Error loading expenses:', error);
            this.showError(error.message);
        } finally {
            this.hideLoading();
        }
    }

    showLoading() {
        const loadingState = document.getElementById('loadingState');
        const expensesContainer = document.getElementById('expensesContainer');
        
        if (loadingState) loadingState.classList.remove('hidden');
        if (expensesContainer) expensesContainer.innerHTML = '';
    }

    hideLoading() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) loadingState.classList.add('hidden');
    }

    showError(message) {
        const errorState = document.getElementById('errorState');
        const errorMessage = document.getElementById('errorMessage');
        
        if (errorState) errorState.classList.remove('hidden');
        if (errorMessage) errorMessage.textContent = `Error: ${message}. Please make sure the API server is running on port 8080.`;
        
        this.hideLoading();
        this.hideEmpty();
    }

    hideError() {
        const errorState = document.getElementById('errorState');
        if (errorState) errorState.classList.add('hidden');
    }

    showEmpty() {
        const emptyState = document.getElementById('emptyState');
        if (emptyState) emptyState.classList.remove('hidden');
    }

    hideEmpty() {
        const emptyState = document.getElementById('emptyState');
        if (emptyState) emptyState.classList.add('hidden');
    }

    updateCategoryFilter() {
        const categoryFilter = document.getElementById('categoryFilter');
        if (!categoryFilter) return;

        // Get unique categories
        const categories = [...new Set(this.expenses.map(expense => expense.category))];
        
        // Clear existing options (except "All Categories")
        categoryFilter.innerHTML = '<option value="">All Categories</option>';
        
        // Add category options
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
    }

    filterExpenses() {
        const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
        const selectedCategory = document.getElementById('categoryFilter')?.value || '';

        this.filteredExpenses = this.expenses.filter(expense => {
            const matchesSearch = !searchTerm || 
                expense.category.toLowerCase().includes(searchTerm) ||
                expense.comments.toLowerCase().includes(searchTerm) ||
                expense.amount.toString().includes(searchTerm);

            const matchesCategory = !selectedCategory || expense.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        this.sortAndDisplayExpenses();
    }

    sortAndDisplayExpenses() {
        // Sort expenses
        this.filteredExpenses.sort((a, b) => {
            let valueA, valueB;

            switch (this.currentSortBy) {
                case 'amount':
                    valueA = parseFloat(a.amount);
                    valueB = parseFloat(b.amount);
                    break;
                case 'category':
                    valueA = a.category.toLowerCase();
                    valueB = b.category.toLowerCase();
                    break;
                case 'createdAt':
                default:
                    valueA = new Date(a.createdAt);
                    valueB = new Date(b.createdAt);
                    break;
            }

            if (valueA < valueB) return this.isAscending ? -1 : 1;
            if (valueA > valueB) return this.isAscending ? 1 : -1;
            return 0;
        });

        this.displayExpenses();
        
        // Re-bind card action handlers via event delegation
        this.bindCardActions();
    }

    bindCardActions() {
        const container = document.getElementById('expensesContainer');
        if (!container || this._cardActionsBound) return;
        this._cardActionsBound = true;
        container.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-expense');
            const deleteBtn = e.target.closest('.delete-expense');
            if (editBtn) {
                const id = parseInt(editBtn.getAttribute('data-id'), 10);
                this.openEditModalById(id);
            } else if (deleteBtn) {
                const id = parseInt(deleteBtn.getAttribute('data-id'), 10);
                this.openDeleteModalById(id);
            }
        });
    }

    displayExpenses() {
        const container = document.getElementById('expensesContainer');
        if (!container) return;

        if (this.filteredExpenses.length === 0 && this.expenses.length === 0) {
            this.showEmpty();
            container.innerHTML = '';
            return;
        } else if (this.filteredExpenses.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <div class="bg-yellow-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                        <i class="fas fa-search text-yellow-600 text-3xl"></i>
                    </div>
                    <h3 class="text-xl font-semibold text-gray-700 mb-2">No Results Found</h3>
                    <p class="text-gray-500">Try adjusting your search or filter criteria.</p>
                </div>
            `;
            this.hideEmpty();
            return;
        }

        this.hideEmpty();

        container.innerHTML = this.filteredExpenses.map(expense => this.createExpenseCard(expense)).join('');
    }

    createExpenseCard(expense) {
        const date = new Date(expense.createdAt);
        const formattedDate = date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        const formattedTime = date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const categoryIcon = this.getCategoryIcon(expense.category);
        const categoryColor = this.getCategoryColor(expense.category);

        return `
            <div class="bg-white rounded-xl card-shadow expense-card animate-slide-up group relative">
                <!-- Hover actions -->
                <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition">
                    <div class="flex items-center space-x-2">
                        <button class="edit-expense inline-flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600" data-id="${expense.id}" title="Edit">
                            <i class="fas fa-pen"></i>
                        </button>
                        <button class="delete-expense inline-flex items-center justify-center w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-600" data-id="${expense.id}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>

                <div class="p-6">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex items-center space-x-3">
                            <div class="bg-${categoryColor}-100 p-3 rounded-full">
                                <i class="fas fa-${categoryIcon} text-${categoryColor}-600 text-lg"></i>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 text-lg">${expense.category}</h3>
                                <p class="text-sm text-gray-500">ID: #${expense.id}</p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="text-2xl font-bold text-gray-900">₹${expense.amount.toFixed(2)}</p>
                            <span class="inline-block px-2 py-1 text-xs font-medium bg-${categoryColor}-100 text-${categoryColor}-700 rounded-full">
                                ${expense.category}
                            </span>
                        </div>
                    </div>
                    
                    <div class="border-t border-gray-100 pt-4">
                        <div class="flex items-center space-x-2 mb-3">
                            <i class="fas fa-comment-alt text-gray-400"></i>
                            <span class="text-gray-700">${expense.comments || 'No comments'}</span>
                        </div>
                        
                        <div class="flex items-center justify-between text-sm text-gray-500">
                            <div class="flex items-center space-x-2">
                                <i class="fas fa-calendar-alt"></i>
                                <span>${formattedDate}</span>
                            </div>
                            <div class="flex items-center space-x-2">
                                <i class="fas fa-clock"></i>
                                <span>${formattedTime}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getCategoryIcon(category) {
        const icons = {
            'Food': 'utensils',
            'Transportation': 'car',
            'Entertainment': 'gamepad',
            'Shopping': 'shopping-bag',
            'Healthcare': 'heartbeat',
            'Education': 'graduation-cap',
            'Utilities': 'bolt',
            'Travel': 'plane',
            'Fitness': 'dumbbell',
            'Other': 'tag'
        };
        return icons[category] || 'receipt';
    }

    getCategoryColor(category) {
        const colors = {
            'Food': 'green',
            'Transportation': 'blue',
            'Entertainment': 'purple',
            'Shopping': 'pink',
            'Healthcare': 'red',
            'Education': 'indigo',
            'Utilities': 'yellow',
            'Travel': 'teal',
            'Fitness': 'orange',
            'Other': 'gray'
        };
        return colors[category] || 'blue';
    }

    updateStats() {
        const totalAmount = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const count = this.expenses.length;
        const average = count > 0 ? totalAmount / count : 0;

        // Update header
        const totalAmountEl = document.getElementById('totalAmount');
        if (totalAmountEl) {
            totalAmountEl.textContent = `₹${totalAmount.toFixed(2)}`;
        }

        // Update stats cards
        const statsTotalEl = document.getElementById('statsTotal');
        const statsCountEl = document.getElementById('statsCount');
        const statsAverageEl = document.getElementById('statsAverage');

        if (statsTotalEl) statsTotalEl.textContent = `₹${totalAmount.toFixed(2)}`;
        if (statsCountEl) statsCountEl.textContent = count.toString();
        if (statsAverageEl) statsAverageEl.textContent = `₹${average.toFixed(2)}`;
    }

    refresh() {
        this.loadExpenses();
    }

    // Modal controls
    openCreateModal() {
        const modal = document.getElementById('createModal');
        const error = document.getElementById('createError');
        if (error) {
            error.classList.add('hidden');
            error.textContent = '';
        }
        if (modal) modal.classList.remove('hidden');
    }

    closeCreateModal() {
        const modal = document.getElementById('createModal');
        const form = document.getElementById('createExpenseForm');
        if (form) form.reset();
        if (modal) modal.classList.add('hidden');
        this.enableSubmitButton();
    }

    async submitCreateExpense() {
        const category = document.getElementById('categoryInput')?.value.trim();
        const amountStr = document.getElementById('amountInput')?.value;
        const comments = document.getElementById('commentsInput')?.value.trim();
        const error = document.getElementById('createError');

        // Basic validation
        const amount = parseFloat(amountStr);
        if (!category) {
            return this.showFormError('Category is required.');
        }
        if (isNaN(amount) || amount <= 0) {
            return this.showFormError('Amount must be a positive number.');
        }

        try {
            this.disableSubmitButton();
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ category, amount, comments })
            });

            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || `HTTP error ${response.status}`);
            }

            this.closeCreateModal();
            this.showToast('Expense created successfully', 'success');
            await this.loadExpenses();
        } catch (err) {
            console.error('Create expense failed', err);
            this.showFormError(`Failed to create expense: ${err.message}`);
            this.enableSubmitButton();
        }
    }

    disableSubmitButton() {
        const btn = document.getElementById('submitCreateBtn');
        if (!btn) return;
        btn.disabled = true;
        btn.classList.add('opacity-70', 'cursor-not-allowed');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Saving...</span>';
        btn.classList.add('space-x-2');
    }

    enableSubmitButton() {
        const btn = document.getElementById('submitCreateBtn');
        if (!btn) return;
        btn.disabled = false;
        btn.classList.remove('opacity-70', 'cursor-not-allowed');
        btn.innerHTML = '<i class="fas fa-save"></i><span>Save</span>';
        btn.classList.add('space-x-2');
    }

    // Edit flow
    openEditModalById(id) {
        const expense = this.expenses.find(x => x.id === id);
        if (!expense) return;
        this.currentEditId = id;
        const modal = document.getElementById('editModal');
        const err = document.getElementById('editError');
        if (err) { err.classList.add('hidden'); err.textContent = ''; }
        document.getElementById('editCategoryInput').value = expense.category || '';
        document.getElementById('editAmountInput').value = expense.amount != null ? expense.amount : '';
        document.getElementById('editCommentsInput').value = expense.comments || '';
        if (modal) modal.classList.remove('hidden');
    }

    closeEditModal() {
        const modal = document.getElementById('editModal');
        if (modal) modal.classList.add('hidden');
        this.currentEditId = null;
        this.enableEditSubmitButton();
    }

    async submitEditExpense() {
        if (!this.currentEditId) return;
        const category = document.getElementById('editCategoryInput')?.value.trim();
        const amountStr = document.getElementById('editAmountInput')?.value;
        const comments = document.getElementById('editCommentsInput')?.value.trim();
        const error = document.getElementById('editError');

        const amount = parseFloat(amountStr);
        if (!category) return this.showEditFormError('Category is required.');
        if (isNaN(amount) || amount <= 0) return this.showEditFormError('Amount must be a positive number.');

        try {
            this.disableEditSubmitButton();
            const response = await fetch(`${this.apiUrl}/${this.currentEditId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category, amount, comments })
            });
            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || `HTTP error ${response.status}`);
            }
            this.closeEditModal();
            this.showToast('Expense updated successfully', 'success');
            await this.loadExpenses();
        } catch (err) {
            console.error('Update expense failed', err);
            this.showEditFormError(`Failed to update: ${err.message}`);
            this.enableEditSubmitButton();
        }
    }

    disableEditSubmitButton() {
        const btn = document.getElementById('submitEditBtn');
        if (!btn) return;
        btn.disabled = true;
        btn.classList.add('opacity-70', 'cursor-not-allowed');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Saving...</span>';
        btn.classList.add('space-x-2');
    }

    enableEditSubmitButton() {
        const btn = document.getElementById('submitEditBtn');
        if (!btn) return;
        btn.disabled = false;
        btn.classList.remove('opacity-70', 'cursor-not-allowed');
        btn.innerHTML = '<i class="fas fa-save"></i><span>Save Changes</span>';
        btn.classList.add('space-x-2');
    }

    showEditFormError(message) {
        const error = document.getElementById('editError');
        if (error) { error.textContent = message; error.classList.remove('hidden'); }
    }

    // Delete flow
    openDeleteModalById(id) {
        this.currentDeleteId = id;
        const modal = document.getElementById('deleteModal');
        const exp = this.expenses.find(x => x.id === id);
        const textEl = document.getElementById('deleteText');
        if (textEl && exp) textEl.textContent = `Delete expense #${id} (${exp.category} - ₹${exp.amount})?`;
        if (modal) modal.classList.remove('hidden');
    }

    closeDeleteModal() {
        const modal = document.getElementById('deleteModal');
        if (modal) modal.classList.add('hidden');
        this.currentDeleteId = null;
    }

    async confirmDeleteExpense() {
        if (!this.currentDeleteId) return;
        try {
            const response = await fetch(`${this.apiUrl}/${this.currentDeleteId}`, { method: 'DELETE' });
            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || `HTTP error ${response.status}`);
            }
            this.closeDeleteModal();
            this.showToast('Expense deleted', 'success');
            await this.loadExpenses();
        } catch (err) {
            console.error('Delete expense failed', err);
            this.showToast(`Failed to delete: ${err.message}`, 'error');
        }
    }

    showFormError(message) {
        const error = document.getElementById('createError');
        if (error) {
            error.textContent = message;
            error.classList.remove('hidden');
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const color = type === 'success' ? 'green' : type === 'error' ? 'red' : 'blue';
        const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';

        const toast = document.createElement('div');
        toast.className = `flex items-center space-x-3 bg-${color}-600 text-white px-4 py-3 rounded-lg shadow-lg animate-slide-up`;
        toast.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>`;

        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('opacity-0', 'transition');
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }
}

// Wire edit/delete modal buttons after DOM ready
function bindGlobalModalButtons(expenseTracker) {
    // Edit modal
    document.getElementById('closeEditModalBtn')?.addEventListener('click', () => expenseTracker.closeEditModal());
    document.getElementById('cancelEditBtn')?.addEventListener('click', () => expenseTracker.closeEditModal());
    document.getElementById('editExpenseForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        expenseTracker.submitEditExpense();
    });

    // Delete modal
    document.getElementById('cancelDeleteBtn')?.addEventListener('click', () => expenseTracker.closeDeleteModal());
    document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => expenseTracker.confirmDeleteExpense());
}

// Global functions
function toggleSortOrder() {
    const expenseTracker = window.expenseTracker;
    if (expenseTracker) {
        expenseTracker.isAscending = !expenseTracker.isAscending;
        
        // Update button icon
        const sortOrderBtn = document.getElementById('sortOrder');
        const icon = sortOrderBtn.querySelector('i');
        if (icon) {
            icon.className = expenseTracker.isAscending ? 
                'fas fa-sort-amount-down' : 'fas fa-sort-amount-up';
        }
        
        expenseTracker.sortAndDisplayExpenses();
    }
}

function refreshExpenses() {
    const expenseTracker = window.expenseTracker;
    if (expenseTracker) {
        expenseTracker.refresh();
    }
}

function loadExpenses() {
    const expenseTracker = window.expenseTracker;
    if (expenseTracker) {
        expenseTracker.loadExpenses();
    }
}

// Initialize the expense tracker when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.expenseTracker = new ExpenseTracker();
    bindGlobalModalButtons(window.expenseTracker);
});

// Add some additional utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

}
