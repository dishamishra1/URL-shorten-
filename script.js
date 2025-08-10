document.addEventListener('DOMContentLoaded', function() {
    const shortenForm = document.getElementById('shortenForm');
    const resultDiv = document.getElementById('result');
    const shortUrlInput = document.getElementById('shortUrl');
    const originalUrlSpan = document.getElementById('originalUrl');
    const clickCountSpan = document.getElementById('clickCount');
    const urlList = document.getElementById('urlList');

    // Load recent URLs on page load
    loadRecentUrls();

    shortenForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const longUrl = document.getElementById('longUrl').value;
        
        if (!longUrl) {
            showMessage('Please enter a URL', 'error');
            return;
        }

        try {
            const response = await fetch('/api/shorten', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ longUrl }),
            });

            const data = await response.json();

            if (response.ok) {
                shortUrlInput.value = data.shortUrl;
                originalUrlSpan.textContent = data.longUrl;
                clickCountSpan.textContent = data.clicks;
                resultDiv.classList.remove('hidden');
                
                showMessage('URL shortened successfully!', 'success');
                
                // Reload recent URLs
                loadRecentUrls();
            } else {
                showMessage(data || 'Error shortening URL', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('Network error. Please try again.', 'error');
        }
    });
});

function copyUrl() {
    const shortUrlInput = document.getElementById('shortUrl');
    shortUrlInput.select();
    document.execCommand('copy');
    
    const copyBtn = document.getElementById('copyBtn');
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    copyBtn.style.background = '#28a745';
    
    setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.style.background = '';
    }, 2000);
}

async function loadRecentUrls() {
    try {
        const response = await fetch('/api/all');
        const urls = await response.json();
        
        const urlList = document.getElementById('urlList');
        
        if (urls.length === 0) {
            urlList.innerHTML = '<p style="text-align: center; color: #666;">No URLs shortened yet.</p>';
            return;
        }
        
        urlList.innerHTML = urls.slice(0, 10).map(url => `
            <div class="url-item">
                <div class="url-item-header">
                    <a href="${url.shortUrl}" target="_blank" class="url-short">${url.shortUrl}</a>
                    <span class="url-clicks">${url.clicks} clicks</span>
                </div>
                <div class="url-original">${url.longUrl}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading URLs:', error);
    }
}

function showMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector('.success-message, .error-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'success-message' : 'error-message';
    messageDiv.textContent = message;
    
    const form = document.querySelector('.url-form');
    form.appendChild(messageDiv);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Update clicks in real-time when viewing stats
async function updateUrlStats(urlCode) {
    try {
        const response = await fetch(`/api/stats/${urlCode}`);
        const data = await response.json();
        
        if (response.ok) {
            const clickCountSpan = document.getElementById('clickCount');
            if (clickCountSpan) {
                clickCountSpan.textContent = data.clicks;
            }
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}
