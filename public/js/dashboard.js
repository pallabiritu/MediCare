document.addEventListener('DOMContentLoaded', async () => {
    const welcomeMsg = document.getElementById('welcome-msg');
    const logoutBtn = document.getElementById('logout-btn');
    const searchForm = document.getElementById('search-form');
    const symptomsInput = document.getElementById('symptoms-input');
    const resultsSection = document.getElementById('results-section');
    const resultsContainer = document.getElementById('results-container');
    const noResults = document.getElementById('no-results');
    const loading = document.getElementById('loading');
    const featuresGrid = document.getElementById('features-grid');
    const searchHistoryCard = document.getElementById('search-history-card');
    const recentSearchesList = document.getElementById('recent-searches-list');
    const symptomSamples = document.getElementById('symptom-samples');
    const aiSummaryCard = document.getElementById('ai-summary-card');
    const aiSummaryText = document.getElementById('ai-summary-text');
    const aiPredictionName = document.getElementById('ai-prediction-name');
    const aiPredictionNote = document.getElementById('ai-prediction-note');
    const aiConfidence = document.getElementById('ai-confidence');
    const aiTopCount = document.getElementById('ai-top-count');
    const aiSuggestions = document.getElementById('ai-suggestions');

    // Check Authentication
    try {
        const res = await fetch('/api/me');
        if (!res.ok) {
            // Not authenticated
            window.location.href = '/';
            return;
        }
        const data = await res.json();
        welcomeMsg.textContent = `Welcome, ${data.user.username}`;
        loadDashboardFeatures();
        loadSearchHistory();
    } catch (err) {
        window.location.href = '/';
    }

    // Handle Logout
    logoutBtn.addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = '/';
    });

    // Handle Search
    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const symptoms = symptomsInput.value.trim();
        if (!symptoms) return;

        // UI Reset
        aiSummaryCard.classList.add('hidden');
        resultsSection.classList.add('hidden');
        noResults.classList.add('hidden');
        loading.classList.remove('hidden');
        resultsContainer.innerHTML = '';

        try {
            const res = await fetch('/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ symptoms })
            });
            const data = await res.json();
            
            loading.classList.add('hidden');
            renderAIAnalysis(data.analysis, data.prediction);
            aiSummaryCard.classList.remove('hidden');
            resultsSection.classList.remove('hidden');

            if (res.ok && data.results && data.results.length > 0) {
                renderResults(data.results);
            } else {
                noResults.classList.remove('hidden');
            }
        } catch (error) {
            loading.classList.add('hidden');
            alert('An error occurred while analyzing symptoms.');
        }
    });

    function renderResults(results) {
        resultsContainer.innerHTML = results.map(disease => {
            const bn = disease.translated || {};
            return `
            <div class="disease-card">
                <h4 class="disease-name">${disease.name}</h4>
                ${bn.name ? `<p class="bengali-text">${bn.name}</p>` : ''}
                <div class="match-badge">Symptom Matches: ${disease.matchCount}</div>
                <p class="disease-desc">${disease.description}</p>
                ${bn.description ? `<p class="bengali-text">${bn.description}</p>` : ''}
                
                <div class="disease-section-title">Common Symptoms</div>
                <p class="disease-symptoms">${disease.symptoms}</p>
                ${bn.symptoms ? `<p class="bengali-text">${bn.symptoms}</p>` : ''}
                
                <div class="disease-section-title">Suggested Treatment</div>
                <p class="disease-treatment">${disease.treatment}</p>
                ${bn.treatment ? `<p class="bengali-text">${bn.treatment}</p>` : ''}
            </div>
        `;
        }).join('');
    }

    function renderAIAnalysis(analysis, prediction) {
        if (!analysis) return;
        aiSummaryText.textContent = analysis.summary;
        aiConfidence.textContent = `${analysis.confidence}%`;
        aiTopCount.textContent = analysis.topDiseases?.length || 0;
        aiSuggestions.innerHTML = analysis.suggestions
            .map(item => `<p>• ${item}</p>`)
            .join('');

        if (prediction) {
            const predictionText = prediction.bengaliName ? `${prediction.disease} — ${prediction.bengaliName}` : prediction.disease;
            aiPredictionName.textContent = predictionText;
            aiPredictionNote.textContent = `${prediction.certainty} match based on ${prediction.symptomsMatched}/${prediction.totalKeywords} symptom keywords.`;
        } else {
            aiPredictionName.textContent = 'N/A';
            aiPredictionNote.textContent = 'Enter more symptoms for a stronger prediction.';
        }
    }

    async function loadDashboardFeatures() {
        try {
            const res = await fetch('/api/features');
            const data = await res.json();
            if (!res.ok) {
                return;
            }
            renderFeatures(data);
        } catch (error) {
            console.warn('Failed to load dashboard features', error);
        }
    }

    function renderFeatures(data) {
        featuresGrid.innerHTML = `
            <div class="feature-card feature-stat-card">
                <h4>${data.stats.searchCount}</h4>
                <p>Your search attempts</p>
            </div>
            ${data.featureCards.map(card => `
                <div class="feature-card">
                    <h4>${card.title}</h4>
                    <p>${card.description}</p>
                </div>
            `).join('')}
            <div class="feature-card feature-list-card">
                <h4>Top Diseases</h4>
                <ul>${data.topDiseases.map(d => `<li>${d.name}</li>`).join('')}</ul>
            </div>
            <div class="feature-card feature-list-card">
                <h4>Health Tips</h4>
                <ul>${data.healthTips.map(tip => `<li>${tip}</li>`).join('')}</ul>
            </div>
        `;
    }

    async function loadSearchHistory() {
        try {
            const res = await fetch('/api/history');
            const data = await res.json();
            if (!res.ok || !data.recentSearches) {
                return;
            }
            renderSearchHistory(data.recentSearches);
        } catch (error) {
            console.warn('Failed to load search history', error);
        }
    }

    function renderSearchHistory(searches) {
        if (!searches || searches.length === 0) {
            recentSearchesList.innerHTML = '<li>No search history yet. Try analyzing symptoms to get started.</li>';
            return;
        }

        recentSearchesList.innerHTML = searches.map(item => `
            <li><strong>${item.query}</strong> <span>${new Date(item.createdAt).toLocaleString()}</span></li>
        `).join('');
    }

    symptomSamples.addEventListener('click', (event) => {
        const button = event.target.closest('.sample-chip');
        if (!button) return;
        symptomsInput.value = button.textContent;
        symptomsInput.focus();
    });
});
