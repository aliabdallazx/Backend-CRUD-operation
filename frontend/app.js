// Use relative URLs to avoid CORS issues
const API_BASE_URL = '/api';

// Simple state management
let items = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('App loaded');
    loadItems();
    setupEventListeners();
});

function setupEventListeners() {
    // Form submission
    const form = document.getElementById('itemForm');
    if (form) {
        form.addEventListener('submit', handleCreateItem);
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadItems);
    }
    
    // Edit form
    const editForm = document.getElementById('editForm');
    if (editForm) {
        editForm.addEventListener('submit', handleUpdateItem);
    }
}

async function loadItems() {
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/items`);
        const data = await response.json();
        
        if (data.status === 'success') {
            items = data.data.items || [];
            renderItems();
            updateStats();
            showMessage('Items loaded successfully', 'success');
        }
    } catch (error) {
        console.error('Error loading items:', error);
        showMessage('Failed to load items: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

function renderItems() {
    const container = document.getElementById('itemsList');
    if (!container) return;
    
    if (items.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 20px;">
                    No items found. Create your first item!
                </td>
            </tr>
        `;
        return;
    }
    
    const html = items.map(item => `
        <tr>
            <td>${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.description || '')}</td>
            <td>$${(item.price || 0).toFixed(2)}</td>
            <td>${escapeHtml(item.category || 'General')}</td>
            <td>
                <span class="status-badge ${item.isAvailable ? 'status-available' : 'status-unavailable'}">
                    ${item.isAvailable ? 'Available' : 'Unavailable'}
                </span>
            </td>
            <td>${new Date(item.createdAt).toLocaleDateString()}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editItem('${item._id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="deleteItem('${item._id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    container.innerHTML = html;
}

async function handleCreateItem(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    
    const itemData = {
        name: formData.get('name'),
        description: formData.get('description'),
        price: parseFloat(formData.get('price')) || 0,
        category: formData.get('category'),
        isAvailable: document.getElementById('isAvailable').checked
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData),
        });
        
        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
            showMessage('Item created successfully!', 'success');
            form.reset();
            loadItems();
        } else {
            throw new Error(data.message || 'Failed to create item');
        }
    } catch (error) {
        console.error('Error creating item:', error);
        showMessage('Error: ' + error.message, 'error');
    }
}

async function editItem(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/items/${id}`);
        const data = await response.json();
        
        if (data.status === 'success') {
            const item = data.data.item;
            
            // Fill edit form
            document.getElementById('editId').value = item._id;
            document.getElementById('editName').value = item.name;
            document.getElementById('editDescription').value = item.description || '';
            document.getElementById('editPrice').value = item.price || 0;
            document.getElementById('editCategory').value = item.category || 'General';
            document.getElementById('editIsAvailable').checked = item.isAvailable;
            
            // Show modal
            document.getElementById('editModal').classList.add('show');
        }
    } catch (error) {
        showMessage('Failed to load item for editing', 'error');
    }
}

async function handleUpdateItem(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const itemData = {
        name: document.getElementById('editName').value,
        description: document.getElementById('editDescription').value,
        price: parseFloat(document.getElementById('editPrice').value) || 0,
        category: document.getElementById('editCategory').value,
        isAvailable: document.getElementById('editIsAvailable').checked
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/items/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData),
        });
        
        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
            showMessage('Item updated successfully!', 'success');
            document.getElementById('editModal').classList.remove('show');
            loadItems();
        }
    } catch (error) {
        showMessage('Failed to update item', 'error');
    }
}

async function deleteItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/items/${id}`, {
            method: 'DELETE',
        });
        
        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
            showMessage('Item deleted successfully!', 'success');
            loadItems();
        }
    } catch (error) {
        showMessage('Failed to delete item', 'error');
    }
}

function updateStats() {
    const total = items.length;
    const available = items.filter(item => item.isAvailable).length;
    
    const totalEl = document.getElementById('totalItems');
    const availableEl = document.getElementById('availableItems');
    const unavailableEl = document.getElementById('unavailableItems');
    
    if (totalEl) totalEl.textContent = total;
    if (availableEl) availableEl.textContent = available;
    if (unavailableEl) unavailableEl.textContent = total - available;
}

function showLoading(show) {
    const loading = document.getElementById('loading');
    const table = document.getElementById('itemsTable');
    
    if (loading) loading.style.display = show ? 'block' : 'none';
    if (table) table.style.display = show ? 'none' : 'table';
}

function showMessage(message, type) {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 4px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        background: ${type === 'success' ? '#2ecc71' : '#e74c3c'};
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions available globally
window.editItem = editItem;
window.deleteItem = deleteItem;
window.closeModal = function() {
    document.getElementById('editModal').classList.remove('show');
};
