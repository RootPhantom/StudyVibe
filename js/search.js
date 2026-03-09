// Search page JavaScript

let allPapers = [];

// Load all papers
async function loadAllPapers() {
    try {
        const db = window.firebaseDB;
        const papersRef = db.collection('papers');
        const snapshot = await papersRef.get();
        
        allPapers = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error loading papers:', error);
    }
}

// Perform search
function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
    
    if (!searchTerm) {
        return;
    }
    
    showLoading(true);
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('noResults').style.display = 'none';
    
    // Filter papers based on search term
    const results = allPapers.filter(paper => {
        return paper.board.toLowerCase().includes(searchTerm) ||
               (paper.class && paper.class.toString().includes(searchTerm)) ||
               paper.year.toString().includes(searchTerm) ||
               paper.subject.toLowerCase().includes(searchTerm) ||
               paper.title.toLowerCase().includes(searchTerm);
    });
    
    setTimeout(() => {
        displaySearchResults(results);
        showLoading(false);
    }, 500);
}

// Display search results
function displaySearchResults(results) {
    const resultsGrid = document.getElementById('searchResultsGrid');
    const resultsCount = document.getElementById('resultsCount');
    const resultsSection = document.getElementById('resultsSection');
    const noResults = document.getElementById('noResults');
    
    resultsCount.textContent = results.length;
    
    if (results.length === 0) {
        resultsSection.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }
    
    resultsSection.style.display = 'block';
    noResults.style.display = 'none';
    
    resultsGrid.innerHTML = results.map(paper => `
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

// Show search suggestions
function showSuggestions() {
    const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
    const suggestionsDiv = document.getElementById('searchSuggestions');
    
    if (!searchTerm || searchTerm.length < 2) {
        suggestionsDiv.classList.remove('show');
        return;
    }
    
    // Get unique suggestions from boards, subjects, and years
    const suggestions = new Set();
    
    allPapers.forEach(paper => {
        if (paper.board.toLowerCase().includes(searchTerm)) {
            suggestions.add(paper.board);
        }
        if (paper.class && ('class ' + paper.class).toLowerCase().includes(searchTerm)) {
            suggestions.add('Class ' + paper.class);
        }
        if (paper.subject.toLowerCase().includes(searchTerm)) {
            suggestions.add(paper.subject);
        }
        if (paper.year.toString().includes(searchTerm)) {
            suggestions.add(paper.year.toString());
        }
    });
    
    const suggestionArray = Array.from(suggestions).slice(0, 5);
    
    if (suggestionArray.length > 0) {
        suggestionsDiv.innerHTML = suggestionArray.map(suggestion => `
            <div class="suggestion-item" onclick="selectSuggestion('${suggestion}')">
                ${suggestion}
            </div>
        `).join('');
        suggestionsDiv.classList.add('show');
    } else {
        suggestionsDiv.classList.remove('show');
    }
}

// Select suggestion
function selectSuggestion(suggestion) {
    document.getElementById('searchInput').value = suggestion;
    document.getElementById('searchSuggestions').classList.remove('show');
    performSearch();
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

// Download paper
function downloadPaper(url, title) {
    // If it's a Google Drive link, ensure it's in download format
    if (isGoogleDriveLink(url)) {
        const downloadUrl = getGDriveDownloadUrl(url);
        window.open(downloadUrl, '_blank');
    } else {
        // For Firebase Storage links, use the download attribute
        const link = document.createElement('a');
        link.href = url;
        link.download = `${title}.pdf`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Show/hide loading
function showLoading(show) {
    document.getElementById('loadingSpinner').style.display = show ? 'block' : 'none';
}

// Utility functions for Google Drive links
function getGDriveFileId(url) {
    let match;
    match = url.match(/[?&]id=([^&]+)/);
    if (match) return match[1];
    match = url.match(/\/file\/d\/([^\/]+)/);
    if (match) return match[1];
    match = url.match(/open\?id=([^&]+)/);
    if (match) return match[1];
    return null;
}

function isGoogleDriveLink(url) {
    return url.includes('drive.google.com');
}

function getGDrivePreviewUrl(url) {
    const fileId = getGDriveFileId(url);
    if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return url;
}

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
    
    const modal = document.getElementById('pdfViewerModal');
    const iframe = document.getElementById('pdfIframe');
    const loading = document.getElementById('pdfLoading');
    const titleElement = document.getElementById('pdfTitle');
    
    titleElement.textContent = title;
    modal.classList.add('show');
    loading.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    let viewUrl = url;
    if (isGoogleDriveLink(url)) {
        const fileId = getGDriveFileId(url);
        if (fileId) {
            viewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
        }
    }
    
    iframe.src = viewUrl;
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
    document.body.style.overflow = '';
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

// Download paper with timer
function downloadPaper(url, title, paperDetails = '') {
    let downloadUrl = url;
    if (isGoogleDriveLink(url)) {
        downloadUrl = getGDriveDownloadUrl(url);
    }
    
    if (!paperDetails && allPapers) {
        const paper = allPapers.find(p => p.fileUrl === url || p.title === title);
        if (paper) {
            paperDetails = `${paper.board} | Class ${paper.class} | ${paper.year} | ${paper.subject}`;
        }
    }
    
    if (typeof startDownloadTimer === 'function') {
        startDownloadTimer(downloadUrl, title, paperDetails);
    } else {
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

// Make functions globally accessible
window.viewPaper = viewPaper;
window.closePDFViewer = closePDFViewer;
window.downloadCurrentPDF = downloadCurrentPDF;
window.openInNewTab = openInNewTab;
window.downloadPaper = downloadPaper;

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    
    // Load papers
    if (window.firebaseDB) {
        loadAllPapers();
    } else {
        setTimeout(loadAllPapers, 1000);
    }
    
    // Search on Enter key
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        } else {
            showSuggestions();
        }
    });
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            document.getElementById('searchSuggestions').classList.remove('show');
        }
    });
});

