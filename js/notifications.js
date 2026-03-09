// Notification System

let notificationCache = [];
let notificationInterval = null;

// Create a notification in Firestore
async function createNotification(type, title, message, metadata = {}) {
    try {
        const db = window.firebaseDB;
        await db.collection('notifications').add({
            type: type, // 'upload', 'edit', 'delete'
            title: title,
            message: message,
            metadata: metadata,
            timestamp: new Date(),
            read: false
        });
        console.log('Notification created:', title);
    } catch (error) {
        console.error('Error creating notification:', error);
    }
}

// Fetch recent notifications (last 30 days)
async function fetchNotifications(limit = 20) {
    try {
        const db = window.firebaseDB;
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const snapshot = await db.collection('notifications')
            .where('timestamp', '>=', thirtyDaysAgo)
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();
        
        notificationCache = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        return notificationCache;
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return [];
    }
}

// Get unread notification count
function getUnreadCount(notifications) {
    return notifications.filter(n => !n.read).length;
}

// Mark all notifications as read
async function markAllAsRead() {
    try {
        const db = window.firebaseDB;
        const batch = db.batch();
        
        const unreadNotifications = notificationCache.filter(n => !n.read);
        
        unreadNotifications.forEach(notification => {
            const ref = db.collection('notifications').doc(notification.id);
            batch.update(ref, { read: true });
        });
        
        await batch.commit();
        
        // Update cache
        notificationCache.forEach(n => n.read = true);
        
        updateNotificationBadge(0);
    } catch (error) {
        console.error('Error marking notifications as read:', error);
    }
}

// Initialize notification dropdown
function initializeNotifications() {
    const notificationIcon = document.getElementById('notificationIcon');
    const notificationDropdown = document.getElementById('notificationDropdown');
    
    if (!notificationIcon || !notificationDropdown) {
        return; // Elements not present on this page
    }
    
    // Load initial notifications
    loadAndDisplayNotifications();
    
    // Refresh notifications every 30 seconds
    notificationInterval = setInterval(loadAndDisplayNotifications, 30000);
    
    // Toggle dropdown
    notificationIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        notificationDropdown.classList.toggle('show');
        
        if (notificationDropdown.classList.contains('show')) {
            // Mark as read after a short delay
            setTimeout(() => {
                markAllAsRead();
            }, 1000);
        }
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!notificationIcon.contains(e.target) && !notificationDropdown.contains(e.target)) {
            notificationDropdown.classList.remove('show');
        }
    });
}

// Load and display notifications
async function loadAndDisplayNotifications() {
    const notifications = await fetchNotifications();
    displayNotifications(notifications);
    
    const unreadCount = getUnreadCount(notifications);
    updateNotificationBadge(unreadCount);
}

// Display notifications in dropdown
function displayNotifications(notifications) {
    const notificationList = document.getElementById('notificationList');
    
    if (!notificationList) return;
    
    if (notifications.length === 0) {
        notificationList.innerHTML = `
            <div class="notification-empty">
                <span class="notification-empty-icon">🔔</span>
                <p>No recent notifications</p>
            </div>
        `;
        return;
    }
    
    notificationList.innerHTML = notifications.map(notification => {
        const icon = getNotificationIcon(notification.type);
        const timeAgo = getTimeAgo(notification.timestamp.toDate());
        const unreadClass = notification.read ? '' : 'unread';
        
        return `
            <div class="notification-item ${unreadClass}">
                <div class="notification-icon ${notification.type}">${icon}</div>
                <div class="notification-content">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-time">${timeAgo}</div>
                </div>
            </div>
        `;
    }).join('');
}

// Get icon based on notification type
function getNotificationIcon(type) {
    switch (type) {
        case 'upload':
            return '📤';
        case 'edit':
            return '✏️';
        case 'delete':
            return '🗑️';
        default:
            return '📄';
    }
}

// Update notification badge
function updateNotificationBadge(count) {
    const badge = document.getElementById('notificationBadge');
    
    if (!badge) return;
    
    if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Get relative time string
function getTimeAgo(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
        return 'Just now';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
        return date.toLocaleDateString();
    }
}

// Clean up interval when leaving page
function cleanupNotifications() {
    if (notificationInterval) {
        clearInterval(notificationInterval);
        notificationInterval = null;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    if (window.firebaseDB) {
        initializeNotifications();
    } else {
        setTimeout(initializeNotifications, 1000);
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', cleanupNotifications);

// Make functions globally accessible
window.createNotification = createNotification;
window.fetchNotifications = fetchNotifications;
window.markAllAsRead = markAllAsRead;

