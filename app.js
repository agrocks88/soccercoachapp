// TactiCoach App - Main Application Logic
class TactiCoach {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'dashboard';
        this.teams = [];
        this.players = [];
        this.matches = [];
        this.currentMatch = null;
        this.lineup = [];
        this.substitutions = [];
        this.events = [];
        this.aiRecommendations = [];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserData();
        this.showSection('dashboard');
        this.setupNavigation();
        this.initializeAI();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const section = e.currentTarget.dataset.section;
                this.showSection(section);
            });
        });

        // Onboarding
        this.setupOnboardingListeners();

        // Dashboard
        this.setupDashboardListeners();

        // Pre-match
        this.setupPreMatchListeners();

        // Match day
        this.setupMatchDayListeners();

        // Export
        this.setupExportListeners();
    }

    setupOnboardingListeners() {
        const nextBtn = document.getElementById('nextStep');
        const prevBtn = document.getElementById('prevStep');
        const finishBtn = document.getElementById('finishOnboarding');

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextOnboardingStep());
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevOnboardingStep());
        }
        if (finishBtn) {
            finishBtn.addEventListener('click', () => this.finishOnboarding());
        }
    }

    setupDashboardListeners() {
        // Quick actions
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleQuickAction(action);
            });
        });
    }

    setupPreMatchListeners() {
        // Formation selection
        document.getElementById('formationSelect')?.addEventListener('change', (e) => {
            this.updateFormation(e.target.value);
        });

        // Lineup builder
        document.querySelectorAll('.player-item').forEach(item => {
            item.addEventListener('click', (e) => {
                this.togglePlayerSelection(e.currentTarget);
            });
        });
    }

    setupMatchDayListeners() {
        // Match controls
        document.getElementById('startMatch')?.addEventListener('click', () => this.startMatch());
        document.getElementById('pauseMatch')?.addEventListener('click', () => this.pauseMatch());
        document.getElementById('endMatch')?.addEventListener('click', () => this.endMatch());

        // Event tracking
        document.querySelectorAll('.event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.addMatchEvent(e.currentTarget.dataset.event);
            });
        });
    }

    setupExportListeners() {
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                this.exportData(format);
            });
        });
    }

    setupNavigation() {
        // Mobile navigation
        if (window.innerWidth <= 768) {
            this.setupMobileNav();
        }
    }

    setupMobileNav() {
        const nav = document.querySelector('.app-nav');
        nav.classList.add('mobile-nav');
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
        }

        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.section === sectionName) {
                btn.classList.add('active');
            }
        });

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    loadSectionData(sectionName) {
        switch (sectionName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'pre-match':
                this.loadPreMatchData();
                break;
            case 'match-day':
                this.loadMatchDayData();
                break;
            case 'post-match':
                this.loadPostMatchData();
                break;
        }
    }

    loadDashboardData() {
        this.updateDashboardStats();
        this.loadRecentMatches();
        this.loadUpcomingMatches();
        this.loadRecentActivity();
    }

    loadPreMatchData() {
        this.loadTeamData();
        this.loadPlayerData();
        this.generateAIRecommendations();
    }

    loadMatchDayData() {
        if (this.currentMatch) {
            this.updateMatchDisplay();
            this.startMatchTimer();
        }
    }

    loadPostMatchData() {
        this.generateMatchReport();
        this.showMatchAnalytics();
    }

    // Onboarding
    nextOnboardingStep() {
        const currentStep = document.querySelector('.step.active');
        const nextStep = currentStep.nextElementSibling;
        
        if (nextStep) {
            currentStep.classList.remove('active');
            nextStep.classList.add('active');
            
            const currentPanel = document.querySelector('.step-panel.active');
            const nextPanel = currentPanel.nextElementSibling;
            
            if (nextPanel) {
                currentPanel.classList.remove('active');
                nextPanel.classList.add('active');
            }
        }
    }

    prevOnboardingStep() {
        const currentStep = document.querySelector('.step.active');
        const prevStep = currentStep.previousElementSibling;
        
        if (prevStep) {
            currentStep.classList.remove('active');
            prevStep.classList.add('active');
            
            const currentPanel = document.querySelector('.step-panel.active');
            const prevPanel = currentPanel.previousElementSibling;
            
            if (prevPanel) {
                currentPanel.classList.remove('active');
                prevPanel.classList.add('active');
            }
        }
    }

    finishOnboarding() {
        const teamData = this.collectOnboardingData();
        this.saveTeamData(teamData);
        this.showSection('dashboard');
    }

    collectOnboardingData() {
        return {
            teamName: document.getElementById('teamName').value,
            teamLogo: document.getElementById('teamLogo').value,
            formation: document.getElementById('defaultFormation').value,
            players: this.collectPlayerData()
        };
    }

    collectPlayerData() {
        const players = [];
        document.querySelectorAll('.player-input').forEach(input => {
            if (input.value.trim()) {
                players.push({
                    name: input.value,
                    position: input.dataset.position,
                    number: input.dataset.number
                });
            }
        });
        return players;
    }

    // Dashboard
    updateDashboardStats() {
        const stats = {
            totalMatches: this.matches.length,
            winRate: this.calculateWinRate(),
            avgGoals: this.calculateAvgGoals(),
            currentStreak: this.calculateStreak()
        };

        document.getElementById('totalMatches').textContent = stats.totalMatches;
        document.getElementById('winRate').textContent = `${stats.winRate}%`;
        document.getElementById('avgGoals').textContent = stats.avgGoals;
        document.getElementById('currentStreak').textContent = stats.currentStreak;
    }

    calculateWinRate() {
        if (this.matches.length === 0) return 0;
        const wins = this.matches.filter(m => m.result === 'win').length;
        return Math.round((wins / this.matches.length) * 100);
    }

    calculateAvgGoals() {
        if (this.matches.length === 0) return 0;
        const totalGoals = this.matches.reduce((sum, m) => sum + m.goalsFor, 0);
        return (totalGoals / this.matches.length).toFixed(1);
    }

    calculateStreak() {
        let streak = 0;
        for (let i = this.matches.length - 1; i >= 0; i--) {
            if (this.matches[i].result === 'win') {
                streak++;
            } else {
                break;
            }
        }
        return streak;
    }

    loadRecentMatches() {
        const recentMatches = this.matches.slice(-3);
        const container = document.getElementById('recentMatches');
        
        if (container) {
            container.innerHTML = recentMatches.map(match => `
                <div class="match-preview">
                    <div class="team">${match.opponent}</div>
                    <div class="vs">${match.goalsFor} - ${match.goalsAgainst}</div>
                    <div class="team">${match.result}</div>
                </div>
            `).join('');
        }
    }

    loadUpcomingMatches() {
        const upcomingMatches = this.getUpcomingMatches();
        const container = document.getElementById('upcomingMatches');
        
        if (container) {
            container.innerHTML = upcomingMatches.map(match => `
                <div class="match-preview">
                    <div class="team">${match.opponent}</div>
                    <div class="vs">${match.date}</div>
                    <div class="team">${match.time}</div>
                </div>
            `).join('');
        }
    }

    loadRecentActivity() {
        const activities = this.getRecentActivity();
        const container = document.getElementById('recentActivity');
        
        if (container) {
            container.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <i class="fas fa-${activity.icon}"></i>
                    <span>${activity.description}</span>
                </div>
            `).join('');
        }
    }

    // Pre-match
    updateFormation(formation) {
        this.currentFormation = formation;
        this.updateLineupDisplay();
        this.generateAIRecommendations();
    }

    updateLineupDisplay() {
        const formation = this.currentFormation || '4-3-3';
        const positions = this.getFormationPositions(formation);
        
        this.renderPitch(positions);
    }

    getFormationPositions(formation) {
        const formations = {
            '4-3-3': [
                { x: 50, y: 85, position: 'GK' },
                { x: 25, y: 70, position: 'LB' },
                { x: 40, y: 70, position: 'CB' },
                { x: 60, y: 70, position: 'CB' },
                { x: 75, y: 70, position: 'RB' },
                { x: 30, y: 50, position: 'CM' },
                { x: 50, y: 50, position: 'CM' },
                { x: 70, y: 50, position: 'CM' },
                { x: 25, y: 30, position: 'LW' },
                { x: 50, y: 25, position: 'ST' },
                { x: 75, y: 30, position: 'RW' }
            ],
            '4-4-2': [
                { x: 50, y: 85, position: 'GK' },
                { x: 25, y: 70, position: 'LB' },
                { x: 40, y: 70, position: 'CB' },
                { x: 60, y: 70, position: 'CB' },
                { x: 75, y: 70, position: 'RB' },
                { x: 25, y: 50, position: 'LM' },
                { x: 40, y: 55, position: 'CM' },
                { x: 60, y: 55, position: 'CM' },
                { x: 75, y: 50, position: 'RM' },
                { x: 40, y: 30, position: 'ST' },
                { x: 60, y: 30, position: 'ST' }
            ]
        };
        
        return formations[formation] || formations['4-3-3'];
    }

    renderPitch(positions) {
        const pitch = document.querySelector('.pitch');
        if (!pitch) return;

        pitch.innerHTML = '';
        
        positions.forEach((pos, index) => {
            const playerDiv = document.createElement('div');
            playerDiv.className = 'pitch-player';
            playerDiv.style.left = `${pos.x}%`;
            playerDiv.style.top = `${pos.y}%`;
            
            playerDiv.innerHTML = `
                <div class="player-circle">${index + 1}</div>
                <div class="player-name">${this.getPlayerForPosition(pos.position)}</div>
                <div class="player-position">${pos.position}</div>
            `;
            
            pitch.appendChild(playerDiv);
        });
    }

    getPlayerForPosition(position) {
        const player = this.players.find(p => p.position === position);
        return player ? player.name : 'TBD';
    }

    generateAIRecommendations() {
        const recommendations = this.aiEngine.generatePreMatchRecommendations({
            team: this.currentTeam,
            formation: this.currentFormation,
            opponent: this.currentOpponent
        });
        
        this.displayAIRecommendations(recommendations);
    }

    displayAIRecommendations(recommendations) {
        const container = document.getElementById('aiRecommendations');
        if (container) {
            container.innerHTML = recommendations.map(rec => `
                <div class="recommendation">
                    <h5>${rec.title}</h5>
                    <p>${rec.description}</p>
                    <div class="confidence">Confidence: ${rec.confidence}%</div>
                </div>
            `).join('');
        }
    }

    // Match Day
    startMatch() {
        this.currentMatch = {
            startTime: Date.now(),
            events: [],
            score: { home: 0, away: 0 },
            status: 'live'
        };
        
        this.startMatchTimer();
        this.startLiveUpdates();
    }

    pauseMatch() {
        if (this.currentMatch) {
            this.currentMatch.status = 'paused';
            this.stopMatchTimer();
        }
    }

    endMatch() {
        if (this.currentMatch) {
            this.currentMatch.status = 'finished';
            this.currentMatch.endTime = Date.now();
            this.stopMatchTimer();
            this.saveMatchData();
            this.showSection('post-match');
        }
    }

    startMatchTimer() {
        this.matchTimer = setInterval(() => {
            this.updateMatchTimer();
        }, 1000);
    }

    stopMatchTimer() {
        if (this.matchTimer) {
            clearInterval(this.matchTimer);
        }
    }

    updateMatchTimer() {
        if (!this.currentMatch) return;
        
        const elapsed = Date.now() - this.currentMatch.startTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        
        const timerDisplay = document.getElementById('matchTimer');
        if (timerDisplay) {
            timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    startLiveUpdates() {
        this.liveUpdateInterval = setInterval(() => {
            this.updateLiveData();
        }, 5000);
    }

    updateLiveData() {
        // Simulate live data updates
        this.generateLiveInsights();
        this.updatePlayerPositions();
        this.checkForEvents();
    }

    addMatchEvent(eventType) {
        if (!this.currentMatch) return;
        
        const event = {
            type: eventType,
            time: Date.now() - this.currentMatch.startTime,
            player: this.getSelectedPlayer(),
            description: this.generateEventDescription(eventType)
        };
        
        this.currentMatch.events.push(event);
        this.displayMatchEvent(event);
    }

    generateEventDescription(eventType) {
        const descriptions = {
            'goal': 'Goal scored!',
            'assist': 'Assist recorded',
            'yellow-card': 'Yellow card given',
            'red-card': 'Red card given',
            'substitution': 'Player substitution',
            'injury': 'Injury reported'
        };
        
        return descriptions[eventType] || 'Event recorded';
    }

    displayMatchEvent(event) {
        const container = document.getElementById('matchEvents');
        if (container) {
            const eventDiv = document.createElement('div');
            eventDiv.className = 'event-item';
            eventDiv.innerHTML = `
                <span class="event-time">${this.formatMatchTime(event.time)}</span>
                <span class="event-type">${event.type}</span>
                <span class="event-description">${event.description}</span>
            `;
            container.prepend(eventDiv);
        }
    }

    formatMatchTime(milliseconds) {
        const minutes = Math.floor(milliseconds / 60000);
        return `${minutes}'`;
    }

    // AI Engine
    initializeAI() {
        this.aiEngine = new AIEngine(this);
    }

    // Data Management
    loadUserData() {
        const savedData = localStorage.getItem('tacticoach-data');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.teams = data.teams || [];
            this.players = data.players || [];
            this.matches = data.matches || [];
            this.currentUser = data.currentUser || null;
        }
    }

    saveUserData() {
        const data = {
            teams: this.teams,
            players: this.players,
            matches: this.matches,
            currentUser: this.currentUser
        };
        
        localStorage.setItem('tacticoach-data', JSON.stringify(data));
    }

    saveTeamData(teamData) {
        this.teams.push(teamData);
        this.players = teamData.players;
        this.saveUserData();
    }

    saveMatchData() {
        if (this.currentMatch) {
            this.matches.push(this.currentMatch);
            this.saveUserData();
        }
    }

    // Export
    exportData(format) {
        const data = this.prepareExportData();
        
        switch (format) {
            case 'pdf':
                this.exportToPDF(data);
                break;
            case 'csv':
                this.exportToCSV(data);
                break;
            case 'json':
                this.exportToJSON(data);
                break;
            case 'image':
                this.exportToImage(data);
                break;
        }
    }

    prepareExportData() {
        return {
            team: this.currentTeam,
            players: this.players,
            matches: this.matches,
            currentMatch: this.currentMatch,
            lineup: this.lineup,
            events: this.events,
            aiRecommendations: this.aiRecommendations
        };
    }

    exportToPDF(data) {
        // Implement PDF export using jsPDF
        console.log('Exporting to PDF:', data);
        this.showExportAnimation('pdf');
    }

    exportToCSV(data) {
        // Implement CSV export
        console.log('Exporting to CSV:', data);
        this.showExportAnimation('csv');
    }

    exportToJSON(data) {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tacticoach-data.json';
        a.click();
        
        this.showExportAnimation('json');
    }

    exportToImage(data) {
        // Implement image export using html2canvas
        console.log('Exporting to image:', data);
        this.showExportAnimation('image');
    }

    showExportAnimation(format) {
        const animation = document.createElement('div');
        animation.className = 'export-animation';
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'export-particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 0.5 + 's';
            animation.appendChild(particle);
        }
        
        document.body.appendChild(animation);
        
        setTimeout(() => {
            animation.remove();
        }, 1000);
    }

    // Utility
    handleQuickAction(action) {
        switch (action) {
            case 'new-match':
                this.showSection('pre-match');
                break;
            case 'view-analytics':
                this.showSection('post-match');
                break;
            case 'export-data':
                this.exportData('json');
                break;
            case 'settings':
                this.showSection('settings');
                break;
        }
    }

    getUpcomingMatches() {
        // Mock upcoming matches
        return [
            { opponent: 'FC United', date: '2025-08-15', time: '19:00' },
            { opponent: 'City FC', date: '2025-08-22', time: '16:00' }
        ];
    }

    getRecentActivity() {
        // Mock recent activity
        return [
            { icon: 'futbol', description: 'Match against FC United analyzed' },
            { icon: 'chart-line', description: 'Team performance updated' },
            { icon: 'users', description: 'New lineup created' }
        ];
    }
}

// AI Engine Class
class AIEngine {
    constructor(app) {
        this.app = app;
        this.models = {
            tactical: new TacticalAnalyzer(),
            performance: new PerformanceAnalyzer(),
            prediction: new MatchPredictor()
        };
    }

    generatePreMatchRecommendations(data) {
        const tactical = this.models.tactical.analyze(data);
        const performance = this.models.performance.analyze(data);
        
        return [
            {
                title: 'Optimal Formation',
                description: `Based on your squad strength, consider using ${tactical.recommendedFormation}`,
                confidence: tactical.confidence
            },
            {
                title: 'Key Players',
                description: `Focus on ${performance.keyPlayers.join(', ')} for maximum impact`,
                confidence: performance.confidence
            },
            {
                title: 'Tactical Focus',
                description: tactical.focusArea,
                confidence: 85
            }
        ];
    }

    generateLiveInsights(matchData) {
        return this.models.tactical.generateLiveInsights(matchData);
    }

    predictOutcome(matchData) {
        return this.models.prediction.predict(matchData);
    }
}

// Tactical Analyzer
class TacticalAnalyzer {
    analyze(data) {
        // Mock tactical analysis
        return {
            recommendedFormation: '4-3-3',
            confidence: 92,
            focusArea: 'Maintain possession and exploit wings'
        };
    }

    generateLiveInsights(matchData) {
        // Mock live insights
        return [
            'Opponent showing weakness on left flank',
            'Consider pressing higher up the pitch',
            'Midfield control is strong - maintain current strategy'
        ];
    }
}

// Performance Analyzer
class PerformanceAnalyzer {
    analyze(data) {
        // Mock performance analysis
        return {
            keyPlayers: ['Player 1', 'Player 2', 'Player 3'],
            confidence: 88
        };
    }
}

// Match Predictor
class MatchPredictor {
    predict(matchData) {
        // Mock prediction
        return {
            winProbability: 65,
            predictedScore: '2-1',
            keyFactors: ['Home advantage', 'Recent form', 'Squad fitness']
        };
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    window.tactiCoach = new TactiCoach();
});

// Service Worker Registration (for PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
