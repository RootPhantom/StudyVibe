// Browse page JavaScript

let allPapers = [];
let filteredPapers = [];

// Load all papers from Firestore
async function loadPapers() {
    showLoading(true);
    
    try {
        const db = window.firebaseDB;
        const papersRef = db.collection('papers');
        const snapshot = await papersRef.orderBy('uploadDate', 'desc').get();
        
        allPapers = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        filteredPapers = [...allPapers];
        
        // Populate filter options
        populateFilterOptions();
        
        // Apply URL parameters if any
        applyURLFilters();
        
        // Display papers
        displayPapers();
        
        showLoading(false);
    } catch (error) {
        console.error('Error loading papers:', error);
        showLoading(false);
        showNoResults(true);
    }
}

// Populate year and subject filter options
function populateFilterOptions() {
    // Get unique years and subjects
    const years = [...new Set(allPapers.map(p => p.year))].sort((a, b) => b - a);
    const subjects = [...new Set(allPapers.map(p => p.subject))].sort();
    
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
    
    filteredPapers = allPapers.filter(paper => {
        return (!board || paper.board === board) &&
               (!classValue || paper.class === classValue) &&
               (!year || paper.year === year) &&
               (!subject || paper.subject === subject);
    });
    
    applySorting();
    displayPapers();
}

// Apply sorting
function applySorting() {
    const sortBy = document.getElementById('sortBy').value;
    
    switch (sortBy) {
        case 'recent':
            filteredPapers.sort((a, b) => b.uploadDate - a.uploadDate);
            break;
        case 'oldest':
            filteredPapers.sort((a, b) => a.uploadDate - b.uploadDate);
            break;
        case 'board':
            filteredPapers.sort((a, b) => a.board.localeCompare(b.board));
            break;
        case 'year':
            filteredPapers.sort((a, b) => b.year - a.year);
            break;
    }
}

// Display papers in grid
function displayPapers() {
    const papersGrid = document.getElementById('papersGrid');
    const resultsCount = document.getElementById('resultsCount');
    
    resultsCount.textContent = filteredPapers.length;
    
    if (filteredPapers.length === 0) {
        papersGrid.innerHTML = '';
        showNoResults(true);
        return;
    }
    
    showNoResults(false);
    
    papersGrid.innerHTML = filteredPapers.map(paper => `
        <div class="paper-card fade-in">
            <div class="paper-header">
                <span class="paper-badge">${paper.board}</span>
                <span class="paper-year">${paper.year}</span>
            </div>
            <h3 class="paper-title">${paper.title}</h3>
            <p class="paper-subject">🎓 Class ${paper.class || 'N/A'} | 📚 ${paper.subject}</p>
            <div class="paper-actions">
                <button class="btn-view" onclick="viewPaper('${paper.fileUrl}', '${paper.title.replace(/'/g, "\\'")}')">
                    👁️ View
                </button>
                <button class="btn-download" onclick="downloadPaper('${paper.fileUrl}', '${paper.title}')">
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

// View paper in modal
function viewPaper(url, title = 'Question Paper') {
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
        downloadPaper(currentPDFUrl, currentPDFTitle);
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
window.viewPaper = viewPaper;
window.closePDFViewer = closePDFViewer;
window.downloadCurrentPDF = downloadCurrentPDF;
window.openInNewTab = openInNewTab;
window.downloadPaper = downloadPaper;

// Download paper with timer
function downloadPaper(url, title, paperDetails = '') {
    // Prepare download URL based on type
    let downloadUrl = url;
    if (isGoogleDriveLink(url)) {
        downloadUrl = getGDriveDownloadUrl(url);
    }
    
    // Find paper details if not provided
    if (!paperDetails && allPapers) {
        const paper = allPapers.find(p => p.fileUrl === url || p.title === title);
        if (paper) {
            paperDetails = `${paper.board} | Class ${paper.class} | ${paper.year} | ${paper.subject}`;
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
    
    filteredPapers = [...allPapers];
    applySorting();
    displayPapers();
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
        displayPapers();
    });
    
    // Load papers
    if (window.firebaseDB) {
        loadPapers();
    } else {
        setTimeout(loadPapers, 1000);
    }
});

