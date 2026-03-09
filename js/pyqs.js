// PYQS page JavaScript

let allPYQS = [];
let filteredPYQS = [];

// Load all PYQS from Firestore
async function loadPYQS() {
    showLoading(true);
    
    try {
        const db = window.firebaseDB;
        const pyqsRef = db.collection('pyqs');
        const snapshot = await pyqsRef.orderBy('uploadDate', 'desc').get();
        
        allPYQS = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        filteredPYQS = [...allPYQS];
        
        // Populate filter options
        populateFilterOptions();
        
        // Apply URL parameters if any
        applyURLFilters();
        
        // Display PYQS
        displayPYQS();
        
        showLoading(false);
    } catch (error) {
        console.error('Error loading PYQS:', error);
        showLoading(false);
        showNoResults(true);
    }
}

// Populate year and subject filter options
function populateFilterOptions() {
    // Get unique years and subjects
    const years = [...new Set(allPYQS.map(p => p.year))].sort((a, b) => b - a);
    const subjects = [...new Set(allPYQS.map(p => p.subject))].sort();
    
    // Populate year filter
    const yearFilter = document.getElementById('yearFilter');
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });
    
    // Populate subject filter
    const subjectFilter = document.getElementById('subjectFilter');
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        subjectFilter.appendChild(option);
    });
}

// Apply filters from URL parameters
function applyURLFilters() {
    const urlParams = new URLSearchParams(window.location.search);
    const board = urlParams.get('board');
    
    if (board) {
        document.getElementById('boardFilter').value = board;
        applyFilters();
    }
}

// Apply filters
function applyFilters() {
    const board = document.getElementById('boardFilter').value;
    const classValue = document.getElementById('classFilter').value;
    const year = document.getElementById('yearFilter').value;
    const subject = document.getElementById('subjectFilter').value;
    
    filteredPYQS = allPYQS.filter(pyq => {
        return (!board || pyq.board === board) &&
               (!classValue || pyq.class === classValue) &&
               (!year || pyq.year === year) &&
               (!subject || pyq.subject === subject);
    });
    
    applySorting();
    displayPYQS();
}

// Apply sorting
function applySorting() {
    const sortBy = document.getElementById('sortBy').value;
    
    switch (sortBy) {
        case 'recent':
            filteredPYQS.sort((a, b) => b.uploadDate - a.uploadDate);
            break;
        case 'oldest':
            filteredPYQS.sort((a, b) => a.uploadDate - b.uploadDate);
            break;
        case 'board':
            filteredPYQS.sort((a, b) => a.board.localeCompare(b.board));
            break;
        case 'year':
            filteredPYQS.sort((a, b) => b.year - a.year);
            break;
    }
}

// Display PYQS in grid
function displayPYQS() {
    const pyqsGrid = document.getElementById('pyqsGrid');
    const resultsCount = document.getElementById('resultsCount');
    
    resultsCount.textContent = filteredPYQS.length;
    
    if (filteredPYQS.length === 0) {
        pyqsGrid.innerHTML = '';
        showNoResults(true);
        return;
    }
    
    showNoResults(false);
    
    pyqsGrid.innerHTML = filteredPYQS.map(pyq => `
        <div class="paper-card fade-in">
            <div class="paper-header">
                <span class="paper-badge">${pyq.board}</span>
                <span class="paper-year">${pyq.year}</span>
            </div>
            <h3 class="paper-title">${pyq.title}</h3>
            <p class="paper-subject">🎓 Class ${pyq.class || 'N/A'} | 📚 ${pyq.subject}</p>
            <div class="paper-actions">
                <button class="btn-view" onclick="viewPYQ('${pyq.fileUrl}', '${pyq.title.replace(/'/g, "\\'")}')">
                    👁️ View
                </button>
                <button class="btn-download" onclick="downloadPYQ('${pyq.fileUrl}', '${pyq.title}')">
                    📥 Download
                </button>
            </div>
        </div>
    `).join('');
}

// Utility function to get Google Drive file ID from URL
function getGDriveFileId(url) {
    // Extract file ID from various Google Drive URL formats
    let match;
    
    // Format: https://drive.google.com/uc?export=download&id=FILE_ID
    match = url.match(/[?&]id=([^&]+)/);
    if (match) return match[1];
    
    // Format: https://drive.google.com/file/d/FILE_ID/
    match = url.match(/\/file\/d\/([^\/]+)/);
    if (match) return match[1];
    
    // Format: https://drive.google.com/open?id=FILE_ID
    match = url.match(/open\?id=([^&]+)/);
    if (match) return match[1];
    
    return null;
}

// Check if URL is a Google Drive link
function isGoogleDriveLink(url) {
    return url.includes('drive.google.com');
}

// Convert to Google Drive preview URL (for viewing)
function getGDrivePreviewUrl(url) {
    const fileId = getGDriveFileId(url);
    if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return url;
}

// Convert to Google Drive download URL
function getGDriveDownloadUrl(url) {
    const fileId = getGDriveFileId(url);
    if (fileId) {
        return `https://drive.google.com/uc?export=download&id=${fileId}`;
    }
    return url;
}

// Global variables for PDF viewer
let currentPDFUrl = '';
let currentPDFTitle = '';

// View PYQS in modal
function viewPYQ(url, title = 'Question Paper') {
    currentPDFUrl = url;
    currentPDFTitle = title;
    
    // Get modal elements
    const modal = document.getElementById('pdfViewerModal');
    const iframe = document.getElementById('pdfIframe');
    const loading = document.getElementById('pdfLoading');
    const titleElement = document.getElementById('pdfTitle');
    
    // Set title
    titleElement.textContent = title;
    
    // Show modal and loading
    modal.classList.add('show');
    loading.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
    
    // Prepare URL for iframe
    let viewUrl = url;
    
    if (isGoogleDriveLink(url)) {
        // For Google Drive, use embedded viewer URL
        const fileId = getGDriveFileId(url);
        if (fileId) {
            viewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
        }
    }
    
    // Load PDF in iframe
    iframe.src = viewUrl;
    
    // Hide loading after iframe loads
    iframe.onload = () => {
        setTimeout(() => {
            loading.classList.add('hidden');
        }, 500);
    };
}

// Close PDF viewer
function closePDFViewer() {
    const modal = document.getElementById('pdfViewerModal');
    const iframe = document.getElementById('pdfIframe');
    
    modal.classList.remove('show');
    iframe.src = '';
    document.body.style.overflow = ''; // Re-enable background scroll
    currentPDFUrl = '';
    currentPDFTitle = '';
}

// Download current PDF
function downloadCurrentPDF() {
    if (currentPDFUrl) {
        downloadPYQ(currentPDFUrl, currentPDFTitle);
    }
}

// Open in new tab
function openInNewTab() {
    if (currentPDFUrl) {
        if (isGoogleDriveLink(currentPDFUrl)) {
            const previewUrl = getGDrivePreviewUrl(currentPDFUrl);
            window.open(previewUrl, '_blank');
        } else {
            window.open(currentPDFUrl, '_blank');
        }
    }
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('pdfViewerModal');
    if (modal && e.target === modal) {
        closePDFViewer();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('pdfViewerModal');
        if (modal && modal.classList.contains('show')) {
            closePDFViewer();
        }
    }
});

// Make functions globally accessible
window.viewPYQ = viewPYQ;
window.closePDFViewer = closePDFViewer;
window.downloadCurrentPDF = downloadCurrentPDF;
window.openInNewTab = openInNewTab;
window.downloadPYQ = downloadPYQ;

// Download PYQS with timer
function downloadPYQ(url, title, paperDetails = '') {
    // Prepare download URL based on type
    let downloadUrl = url;
    if (isGoogleDriveLink(url)) {
        downloadUrl = getGDriveDownloadUrl(url);
    }
    
    // Find paper details if not provided
    if (!paperDetails && allPYQS) {
        const pyq = allPYQS.find(p => p.fileUrl === url || p.title === title);
        if (pyq) {
            paperDetails = `${pyq.board} | Class ${pyq.class} | ${pyq.year} | ${pyq.subject}`;
        }
    }
    
    // Start download timer (defined in download-timer.js)
    if (typeof startDownloadTimer === 'function') {
        startDownloadTimer(downloadUrl, title, paperDetails);
    } else {
        // Fallback to direct download if timer module not loaded
        if (isGoogleDriveLink(url)) {
            window.open(downloadUrl, '_blank');
        } else {
            const link = document.createElement('a');
            link.href = url;
            link.download = `${title}.pdf`;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
}

// Clear all filters
function clearFilters() {
    document.getElementById('boardFilter').value = '';
    document.getElementById('classFilter').value = '';
    document.getElementById('yearFilter').value = '';
    document.getElementById('subjectFilter').value = '';
    
    filteredPYQS = [...allPYQS];
    applySorting();
    displayPYQS();
}

// Show/hide loading spinner
function showLoading(show) {
    document.getElementById('loadingSpinner').style.display = show ? 'block' : 'none';
}

// Show/hide no results message
function showNoResults(show) {
    document.getElementById('noResults').style.display = show ? 'block' : 'none';
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Add event listeners for filters
    document.getElementById('boardFilter').addEventListener('change', applyFilters);
    document.getElementById('classFilter').addEventListener('change', applyFilters);
    document.getElementById('yearFilter').addEventListener('change', applyFilters);
    document.getElementById('subjectFilter').addEventListener('change', applyFilters);
    document.getElementById('sortBy').addEventListener('change', () => {
        applySorting();
        displayPYQS();
    });
    
    // Load PYQS
    if (window.firebaseDB) {
        loadPYQS();
    } else {
        setTimeout(loadPYQS, 1000);
    }
});

