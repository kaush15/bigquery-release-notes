// State Management
let releaseNotes = [];
let filteredNotes = [];
let selectedNote = null;
let currentFilter = 'all';
let searchQuery = '';

// DOM Elements
const notesList = document.getElementById('notesList');
const searchInput = document.getElementById('searchInput');
const filterTabs = document.querySelectorAll('.filter-tab');
const refreshBtn = document.getElementById('refreshBtn');
const refreshIcon = refreshBtn.querySelector('.spinner-icon');
const lastUpdatedTime = document.getElementById('lastUpdatedTime');

const welcomeContainer = document.getElementById('welcomeContainer');
const detailContainer = document.getElementById('detailContainer');
const detailTitle = document.getElementById('detailTitle');
const detailDate = document.getElementById('detailDate');
const detailLink = document.getElementById('detailLink');
const detailTags = document.getElementById('detailTags');
const detailContent = document.getElementById('detailContent');

const tweetTextarea = document.getElementById('tweetTextarea');
const charCount = document.getElementById('charCount');
const templateBtn = document.getElementById('templateBtn');
const templatesMenu = document.getElementById('templatesMenu');
const copyTweetBtn = document.getElementById('copyTweetBtn');
const tweetBtn = document.getElementById('tweetBtn');

const notificationContainer = document.getElementById('notificationContainer');

// Initialize the Application
document.addEventListener('DOMContentLoaded', () => {
    fetchReleaseNotes();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Refresh action
    refreshBtn.addEventListener('click', fetchReleaseNotes);
    
    // Search filter
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        applyFiltersAndSearch();
    });

    // Tag category filter
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-type');
            applyFiltersAndSearch();
        });
    });

    // Tweet Character Counter
    tweetTextarea.addEventListener('input', updateCharCount);

    // Copy Tweet Button
    copyTweetBtn.addEventListener('click', copyTweetToClipboard);

    // Tweet Button (Twitter Web Intent)
    tweetBtn.addEventListener('click', openTwitterIntent);

    // Templates Dropdown Toggle
    templateBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        templatesMenu.style.display = templatesMenu.style.display === 'flex' ? 'none' : 'flex';
    });

    // Close templates menu when clicking outside
    document.addEventListener('click', () => {
        templatesMenu.style.display = 'none';
    });

    // Template selection
    templatesMenu.addEventListener('click', (e) => {
        if (e.target.classList.contains('dropdown-item')) {
            const templateType = e.target.getAttribute('data-template');
            applyTweetTemplate(templateType);
            templatesMenu.style.display = 'none';
        }
    });
}

// Fetch Release Notes from backend
async function fetchReleaseNotes() {
    try {
        setLoadingState(true);
        const response = await fetch('/api/release-notes');
        
        if (!response.ok) {
            throw new Error(`Failed to fetch release notes: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.status === 'success') {
            releaseNotes = data.notes.map(note => {
                const parsedTags = detectTags(note.title, note.content);
                return {
                    ...note,
                    tags: parsedTags,
                    formattedDate: formatDate(note.updated)
                };
            });
            
            // Set last updated time
            const now = new Date();
            lastUpdatedTime.textContent = `Synced: ${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
            
            showToast('Release notes synced successfully!', 'success');
            applyFiltersAndSearch();
        } else {
            throw new Error(data.message || 'Unknown server error');
        }
    } catch (error) {
        console.error(error);
        showToast(`Error syncing notes: ${error.message}`, 'error');
        notesList.innerHTML = `<div class="error-state"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load notes.</p></div>`;
    } finally {
        setLoadingState(false);
    }
}

// Set Loading UI State
function setLoadingState(isLoading) {
    if (isLoading) {
        refreshIcon.classList.add('spinning');
        refreshBtn.disabled = true;
        
        // Show skeleton loading if list is empty
        if (releaseNotes.length === 0) {
            notesList.innerHTML = `
                <div class="skeleton-list">
                    <div class="skeleton-item"></div>
                    <div class="skeleton-item"></div>
                    <div class="skeleton-item"></div>
                    <div class="skeleton-item"></div>
                </div>`;
        }
    } else {
        refreshIcon.classList.remove('spinning');
        refreshBtn.disabled = false;
    }
}

// Helper: Format Atom date strings
function formatDate(dateStr) {
    if (!dateStr) return 'Unknown Date';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) {
            // Return raw string if parsing fails
            return dateStr.split('T')[0] || dateStr;
        }
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    } catch (e) {
        return dateStr;
    }
}

// Helper: Automatically classify release note based on keyword analysis
function detectTags(title, htmlContent) {
    const tags = [];
    const text = (title + ' ' + htmlContent).toLowerCase();
    
    // Feature detection
    if (text.includes('introduce') || text.includes('new feature') || text.includes('support for') || text.includes('is now available') || text.includes('generally available') || text.includes('ga') || text.includes('preview') || text.includes('beta')) {
        tags.push('feature');
    }
    
    // Changes / Updates detection
    if (text.includes('change') || text.includes('update') || text.includes('modify') || text.includes('improve') || text.includes('optimize') || text.includes('behavior')) {
        tags.push('changed');
    }
    
    // Deprecation detection
    if (text.includes('deprecat') || text.includes('remove') || text.includes('disable') || text.includes('obsolet') || text.includes('end of support')) {
        tags.push('deprecated');
    }
    
    // General fallback
    if (tags.length === 0) {
        tags.push('general');
    }
    
    return tags;
}

// Render Notes List in sidebar
function renderNotesList() {
    notesList.innerHTML = '';
    
    if (filteredNotes.length === 0) {
        notesList.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-folder-open"></i>
                <p>No release notes match your filters.</p>
            </div>`;
        return;
    }
    
    filteredNotes.forEach(note => {
        const item = document.createElement('div');
        item.className = 'note-item';
        if (selectedNote && selectedNote.id === note.id) {
            item.classList.add('active');
        }
        
        // Render badges
        let tagHtml = '';
        note.tags.forEach(tag => {
            tagHtml += `<span class="badge ${tag}-badge">${tag}</span>`;
        });
        
        // Strip HTML for list preview
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = note.content;
        const textContent = tempDiv.textContent || tempDiv.innerText || '';
        
        item.innerHTML = `
            <div class="note-item-header">
                <span class="note-item-date">${note.formattedDate}</span>
                <div class="note-item-tags">${tagHtml}</div>
            </div>
            <h3 class="note-item-title">${note.title}</h3>
            <p class="note-item-preview">${textContent.slice(0, 100)}...</p>
        `;
        
        item.addEventListener('click', () => selectNote(note));
        notesList.appendChild(item);
    });
}

// Select a release note to display details
function selectNote(note) {
    selectedNote = note;
    
    // Highlight active item in sidebar
    const items = notesList.querySelectorAll('.note-item');
    items.forEach((item, index) => {
        if (filteredNotes[index] && filteredNotes[index].id === note.id) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Populate Details
    detailTitle.textContent = note.title;
    detailDate.textContent = note.formattedDate;
    detailLink.href = note.link;
    
    // Inject Tags
    detailTags.innerHTML = '';
    note.tags.forEach(tag => {
        const badge = document.createElement('span');
        badge.className = `badge ${tag}-badge`;
        badge.textContent = tag;
        detailTags.appendChild(badge);
    });
    
    // Inject HTML Content safely
    detailContent.innerHTML = note.content;
    
    // Hide welcome, show details
    welcomeContainer.style.display = 'none';
    detailContainer.style.display = 'flex';
    
    // Generate default tweet
    applyTweetTemplate('default');
    
    // Scroll detail page to top
    document.querySelector('.detail-body').scrollTop = 0;
}

// Filter and Search notes
function applyFiltersAndSearch() {
    filteredNotes = releaseNotes.filter(note => {
        // Apply category filter
        const matchesFilter = currentFilter === 'all' || note.tags.includes(currentFilter);
        
        // Apply search query
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = note.content;
        const textContent = (tempDiv.textContent || tempDiv.innerText || '').toLowerCase();
        const matchesSearch = note.title.toLowerCase().includes(searchQuery) || textContent.includes(searchQuery);
        
        return matchesFilter && matchesSearch;
    });
    
    renderNotesList();
    
    // If selected note is no longer in filtered list, hide details and show welcome
    if (selectedNote && !filteredNotes.some(n => n.id === selectedNote.id)) {
        selectedNote = null;
        detailContainer.style.display = 'none';
        welcomeContainer.style.display = 'flex';
    }
}

// Get Clean Plain Text Summary of the note
function getCleanSummary(maxLength = 140) {
    if (!selectedNote) return '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = selectedNote.content;
    let text = tempDiv.textContent || tempDiv.innerText || '';
    
    // Clean up extra whitespace and newlines
    text = text.replace(/\s+/g, ' ').trim();
    
    if (text.length > maxLength) {
        return text.slice(0, maxLength - 3) + '...';
    }
    return text;
}

// Compose Tweet draft from templates
function applyTweetTemplate(templateType) {
    if (!selectedNote) return;
    
    const summary = getCleanSummary(130);
    const link = selectedNote.link;
    let tweet = '';
    
    switch (templateType) {
        case 'hype':
            tweet = `🚀 BigQuery updates just dropped!\n\n"${summary}"\n\nFull release notes here: ${link} #BigQuery #GoogleCloud #DataEngineering`;
            break;
            
        case 'brief':
            tweet = `BigQuery Update: ${selectedNote.title} ${link} #BigQuery`;
            break;
            
        case 'default':
        default:
            tweet = `Google Cloud BigQuery Update:\n\n${summary}\n\nRead more here: ${link} #BigQuery #GoogleCloud`;
            break;
    }
    
    tweetTextarea.value = tweet;
    updateCharCount();
}

// Character Count Updater
function updateCharCount() {
    const len = tweetTextarea.value.length;
    charCount.textContent = `${len} / 280`;
    
    // Styling classes depending on length
    charCount.className = 'char-count';
    if (len > 280) {
        charCount.classList.add('danger');
    } else if (len > 250) {
        charCount.classList.add('warning');
    }
}

// Copy Tweet text to Clipboard
function copyTweetToClipboard() {
    const text = tweetTextarea.value;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Tweet copied to clipboard!', 'success');
        
        // Temporary icon swap to show success
        const copyIcon = copyTweetBtn.querySelector('i');
        copyIcon.className = 'fa-solid fa-check';
        copyIcon.style.color = 'var(--google-green)';
        
        setTimeout(() => {
            copyIcon.className = 'fa-regular fa-copy';
            copyIcon.style.color = '';
        }, 1500);
    }).catch(err => {
        console.error('Could not copy text: ', err);
        showToast('Failed to copy text', 'error');
    });
}

// Open Tweet intent page
function openTwitterIntent() {
    const text = tweetTextarea.value;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=550,height=420');
}

// Toast Alert System
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-exclamation';
    
    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <span>${message}</span>
    `;
    
    notificationContainer.appendChild(toast);
    
    // Trigger animation frame for browser layout calculation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}
