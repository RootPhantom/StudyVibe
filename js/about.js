// About Page JavaScript

// Load total papers count
async function loadPapersCount() {
    try {
        // Get total count from Firestore
        const papersSnapshot = await firebase.firestore().collection('papers').get();
        const pyqsSnapshot = await firebase.firestore().collection('pyqs').get();
        
        const totalCount = papersSnapshot.size + pyqsSnapshot.size;
        
        const totalPapersElement = document.getElementById('totalPapersAbout');
        if (totalPapersElement) {
            totalPapersElement.textContent = totalCount > 0 ? `${totalCount}+` : '500+';
        }
    } catch (error) {
        console.log('Error loading papers count:', error);
        // Keep default value if error
    }
}

// Animate numbers on scroll
function animateOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, {
        threshold: 0.1
    });

    // Observe all cards
    const cards = document.querySelectorAll('.info-card, .developer-card, .tech-card, .feature-item, .contact-card, .contribute-card');
    cards.forEach(card => {
        observer.observe(card);
    });
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Load papers count
    loadPapersCount();
    
    // Setup scroll animations
    animateOnScroll();
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Add animation class to CSS
const style = document.createElement('style');
style.textContent = `
    .info-card, .developer-card, .tech-card, .feature-item, .contact-card, .contribute-card {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);

