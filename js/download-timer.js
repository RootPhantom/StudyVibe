// Download Timer Module

let timerInterval = null;
let currentDownloadUrl = null;
let currentPaperTitle = null;

// Initialize timer modal HTML
function initTimerModal() {
    const modalHTML = `
        <div id="downloadTimerModal" class="download-timer-modal">
            <div class="download-timer-content">
                <div class="timer-icon">⏱️</div>
                <h2 class="timer-title">Preparing Your Download</h2>
                <div class="paper-info-display" id="paperInfoDisplay">
                    <h3 id="timerPaperTitle">Question Paper</h3>
                    <p id="timerPaperDetails"></p>
                </div>
                
                <!-- Google AdSense Ad -->
                <div class="timer-ad-container">
                    <ins class="adsbygoogle"
                         style="display:block"
                        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
                         data-ad-slot="1234567890"
                         data-ad-format="auto"
                         data-full-width-responsive="true"></ins>
                </div>
                
                <p class="timer-message">Your download will start in...</p>
                
                <div class="timer-display">
                    <div class="timer-circle">
                        <svg width="150" height="150">
                            <circle class="timer-circle-bg" cx="75" cy="75" r="70"></circle>
                            <circle class="timer-circle-progress" id="timerCircleProgress" cx="75" cy="75" r="70"></circle>
                        </svg>
                    </div>
                    <div class="timer-number" id="timerNumber">10</div>
                </div>
                
                <span class="timer-label">seconds remaining</span>
                
                <div class="preparing-download" id="preparingDownload">
                    <div class="preparing-icon">📥</div>
                    <div class="preparing-text">Starting download...</div>
                </div>
                
                <button class="timer-cancel-btn" onclick="cancelDownloadTimer()">Cancel</button>
            </div>
        </div>
    `;
    
    // Add modal to body if not exists
    if (!document.getElementById('downloadTimerModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }
}

// Show timer modal and start countdown
function startDownloadTimer(downloadUrl, paperTitle = 'Question Paper', paperDetails = '') {
    initTimerModal();
    
    currentDownloadUrl = downloadUrl;
    currentPaperTitle = paperTitle;
    
    const modal = document.getElementById('downloadTimerModal');
    const timerNumber = document.getElementById('timerNumber');
    const timerCircle = document.getElementById('timerCircleProgress');
    const preparingDiv = document.getElementById('preparingDownload');
    const paperTitleEl = document.getElementById('timerPaperTitle');
    const paperDetailsEl = document.getElementById('timerPaperDetails');
    
    // Set paper info
    paperTitleEl.textContent = paperTitle;
    paperDetailsEl.textContent = paperDetails;
    
    // Show modal
    modal.classList.add('show');
    
    // Load AdSense ads
    try {
        (adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
        console.log('AdSense error:', e);
    }
    
    // Set up circle progress
    const circumference = 2 * Math.PI * 70;
    timerCircle.style.strokeDasharray = circumference;
    timerCircle.style.strokeDashoffset = 0;
    
    let secondsLeft = 10;
    timerNumber.textContent = secondsLeft;
    
    // Clear any existing interval
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Start countdown
    timerInterval = setInterval(() => {
        secondsLeft--;
        timerNumber.textContent = secondsLeft;
        
        // Update circle progress
        const progress = (10 - secondsLeft) / 10;
        const offset = circumference * progress;
        timerCircle.style.strokeDashoffset = offset;
        
        // Add animation effect
        timerNumber.style.transform = 'scale(1.2)';
        setTimeout(() => {
            timerNumber.style.transform = 'scale(1)';
        }, 100);
        
        if (secondsLeft <= 0) {
            clearInterval(timerInterval);
            startDownload();
        }
    }, 1000);
}

// Start the actual download
function startDownload() {
    const preparingDiv = document.getElementById('preparingDownload');
    const timerNumber = document.getElementById('timerNumber');
    const timerLabel = document.querySelector('.timer-label');
    
    // Show preparing message
    timerNumber.style.display = 'none';
    timerLabel.style.display = 'none';
    preparingDiv.classList.add('show');
    
    // Wait a moment for visual feedback
    setTimeout(() => {
        if (currentDownloadUrl) {
            // Create a temporary link and click it
            const link = document.createElement('a');
            link.href = currentDownloadUrl;
            link.download = currentPaperTitle || 'question-paper.pdf';
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Show success notification if notifications module exists
            if (typeof showNotification === 'function') {
                showNotification('Download started successfully!', 'success');
            }
        }
        
        // Close modal after a short delay
        setTimeout(() => {
            closeDownloadTimer();
        }, 1500);
    }, 1000);
}

// Cancel download timer
function cancelDownloadTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    closeDownloadTimer();
    
    // Show cancellation notification if notifications module exists
    if (typeof showNotification === 'function') {
        showNotification('Download cancelled', 'info');
    }
}

// Close timer modal
function closeDownloadTimer() {
    const modal = document.getElementById('downloadTimerModal');
    if (modal) {
        modal.classList.remove('show');
    }
    
    // Reset states
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    currentDownloadUrl = null;
    currentPaperTitle = null;
    
    // Reset UI elements
    setTimeout(() => {
        const timerNumber = document.getElementById('timerNumber');
        const timerLabel = document.querySelector('.timer-label');
        const preparingDiv = document.getElementById('preparingDownload');
        const timerCircle = document.getElementById('timerCircleProgress');
        
        if (timerNumber) timerNumber.style.display = 'block';
        if (timerLabel) timerLabel.style.display = 'block';
        if (preparingDiv) preparingDiv.classList.remove('show');
        if (timerNumber) timerNumber.textContent = '10';
        if (timerCircle) timerCircle.style.strokeDashoffset = 0;
    }, 300);
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('downloadTimerModal');
    if (modal && event.target === modal) {
        cancelDownloadTimer();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(event) {
    const modal = document.getElementById('downloadTimerModal');
    if (modal && modal.classList.contains('show') && event.key === 'Escape') {
        cancelDownloadTimer();
    }
});

// Show notification helper (basic version if notifications.js not loaded)
function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initTimerModal();
});

