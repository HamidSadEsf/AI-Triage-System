// DOM Elements
const ticketListRoot = document.getElementById('ticket-list-root');
const detailPanel = document.getElementById('detail-panel');
const emptyState = document.getElementById('empty-state');
const detailContent = document.getElementById('detail-content');

// Helper component for icons based on AI Intent
function getIntentIcon(intent) {
    const lowercaseIntent = intent.toLowerCase();
    if (lowercaseIntent.includes('fraud') || lowercaseIntent.includes('dispute')) return 'shield-alert';
    if (lowercaseIntent.includes('fee')) return 'receipt';
    if (lowercaseIntent.includes('lock') || lowercaseIntent.includes('access')) return 'lock';
    if (lowercaseIntent.includes('open') || lowercaseIntent.includes('account')) return 'briefcase';
    return 'message-square';
}

function getUrgencyClass(urgencyLevel) {
    if (urgencyLevel === 3) return 'dot-high';
    if (urgencyLevel === 2) return 'dot-medium';
    return 'dot-low';
}

function getUrgencyBadgeClass(urgencyLevel) {
    if (urgencyLevel === 3) return 'badge-urgent';
    if (urgencyLevel === 2) return 'badge-medium';
    return 'badge-low';
}

// State
let activeTicketId = null;
let currentFilter = 'All New';

// Render List
function renderTicketList() {
    ticketListRoot.innerHTML = '';

    let filteredTickets = mockTickets;
    if (currentFilter === 'High Urgency') {
        filteredTickets = mockTickets.filter(t => t.aiAnalysis.urgencyLevel === 3);
    } else if (currentFilter === 'Fraud Flags') {
        filteredTickets = mockTickets.filter(t => {
            const intent = t.aiAnalysis.intent.toLowerCase();
            return intent.includes('fraud') || intent.includes('dispute') || intent.includes('scam');
        });
    }

    filteredTickets.forEach(ticket => {
        const row = document.createElement('div');
        row.className = `ticket-row ${ticket.id === activeTicketId ? 'active' : ''}`;
        row.onclick = () => selectTicket(ticket.id);

        const ai = ticket.aiAnalysis;
        const iconName = getIntentIcon(ai.intent);
        const dotClass = getUrgencyClass(ai.urgencyLevel);

        row.innerHTML = `
            <div class="col-id">${ticket.id}</div>
            <div class="col-customer">${ticket.customer.name}</div>
            <div class="col-subject" title="${ticket.subject}">${ticket.subject}</div>
            <div class="col-intent">
                <span class="intent-display">
                    <i data-lucide="${iconName}"></i> ${ai.intent}
                </span>
            </div>
            <div class="col-urgency">
                <span class="urgency-dot ${dotClass}"></span>${ai.urgency}
            </div>
            <div class="col-time">${ticket.receivedTime}</div>
        `;

        ticketListRoot.appendChild(row);
    });

    // Re-initialize icons inside new DOM nodes
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Select Ticket
function selectTicket(id) {
    activeTicketId = id;
    renderTicketList(); // re-render to update active class

    const ticket = mockTickets.find(t => t.id === id);
    if (!ticket) return;

    // Hide empty state, show content
    emptyState.classList.add('hidden');
    detailContent.classList.remove('hidden');

    // Populate Data
    document.getElementById('d-title').textContent = ticket.subject;
    document.getElementById('d-id').textContent = ticket.id;

    document.getElementById('d-customer-name').textContent = ticket.customer.name;
    document.getElementById('d-customer-id').textContent = ticket.customer.id;
    document.getElementById('d-tier').textContent = ticket.customer.tier;

    document.getElementById('d-time').textContent = `Received ${ticket.receivedTime}`;
    // Simple sanitization for mock
    document.getElementById('d-message').textContent = ticket.message;

    // AI Data
    const ai = ticket.aiAnalysis;
    document.getElementById('d-intent-badge').textContent = ai.intent;

    const urgBadge = document.getElementById('d-urgency-badge');
    urgBadge.textContent = ai.urgency;
    urgBadge.className = `badge ${getUrgencyBadgeClass(ai.urgencyLevel)}`;

    // Build Entities
    const entitiesRoot = document.getElementById('d-entities');
    entitiesRoot.innerHTML = '';
    for (const [key, value] of Object.entries(ai.entities)) {
        const li = document.createElement('li');
        li.className = 'entity-tag';
        li.innerHTML = `<span class="entity-key">${key}:</span> <span class="entity-value">${value}</span>`;
        entitiesRoot.appendChild(li);
    }

    // Build Actions
    const actionsRoot = document.getElementById('d-actions');
    actionsRoot.innerHTML = '';
    ai.suggestedActions.forEach(action => {
        const btnClass = action.primary ? 'btn-primary' : 'btn-secondary';
        const template = `
            <div class="action-row">
                <span class="action-desc">${action.label}</span>
                <button class="btn ${btnClass}"><i data-lucide="${action.icon}"></i> ${action.primary ? 'Execute' : 'Select'}</button>
            </div>
        `;
        actionsRoot.insertAdjacentHTML('beforeend', template);
    });

    if (window.lucide) {
        lucide.createIcons();
    }
}

// Setup Filters
function setupFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.textContent.trim();
            renderTicketList();
        });
    });
}

// Live API Integration
async function fetchLiveTicket() {
    const btn = document.getElementById('btn-fetch-live');
    const originalText = btn.innerHTML;

    // Set loading state
    btn.innerHTML = `<i data-lucide="loader"></i> Processing...`;
    btn.disabled = true;
    if (window.lucide) lucide.createIcons();

    try {
        const response = await fetch('http://localhost:8080/api/tickets/next', {
            method: 'POST'
        });

        if (!response.ok) throw new Error('API Request Failed');

        const newTicket = await response.json();

        // Add to our mock state
        mockTickets.unshift(newTicket);

        // Re-render
        renderTicketList();

        // Select it automatically to show the user
        selectTicket(newTicket.id);

    } catch (error) {
        console.error(error);
        alert('Failed to fetch live ticket. Ensure the backend FastAPI server is running.');
    } finally {
        // Restore button state
        btn.innerHTML = originalText;
        btn.disabled = false;
        if (window.lucide) lucide.createIcons();
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupFilters();
    renderTicketList();

    const liveBtn = document.getElementById('btn-fetch-live');
    if (liveBtn) {
        liveBtn.addEventListener('click', fetchLiveTicket);
    }
});
