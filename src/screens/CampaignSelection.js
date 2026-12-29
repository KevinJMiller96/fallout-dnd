
import { supabase } from '../services/supabase.js';
import { getUserCampaigns } from '../campaign/campaignService.js';
import { showCampaignDashboard } from '../campaign/campaignDashboard.js';
import '../styles/campaign-selection.css';

export async function showCampaignSelection({ onBack } = {}) {
    const app = document.getElementById('app');

    app.innerHTML = `
        <section class="campaign-screen">
            <div class="campaign-background"></div>
            <div class="campaign-scanlines"></div>
            <div class="campaign-vignette"></div>
            <div class="campaign-flicker"></div>

            <header class="campaign-header">
                <div class="campaign-brand">
                    <span>ROBCO INDUSTRIES</span>
                    <span>TERMINAL SYSTEM</span>
                </div>

                <div class="campaign-title">
                    <span class="campaign-overline">PERSONAL DATA</span>
                    <h1>LOAD CAMPAIGN</h1>
                    <p>Select a saved campaign to continue.</p>
                </div>
            </header>

            <main class="campaign-main">
                <div class="campaign-list-panel">
                    <div class="campaign-list-heading">
                        <span>AVAILABLE CAMPAIGNS</span>
                        <span id="campaign-count">SEARCHING...</span>
                    </div>

                    <div id="campaign-list" class="campaign-list">
                        <p class="campaign-status">ACCESSING DATABASE...</p>
                    </div>

                    <div class="campaign-list-footer">
                        <span>ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM</span>
                        <span>V. 2077</span>
                    </div>
                </div>

                <aside class="campaign-details" id="campaign-details">
                    <span class="campaign-overline">CAMPAIGN DATA</span>
                    <h2>PLEASE WAIT</h2>
                    <p>Retrieving campaign information...</p>
                </aside>
            </main>

            <footer class="campaign-footer">
                <div class="campaign-controls">
                    <span><kbd>↑</kbd><kbd>↓</kbd> SELECT</span>
                    <span><kbd>ENTER</kbd> LOAD CAMPAIGN</span>
                    <span><kbd>ESC</kbd> BACK</span>
                </div>

                <div class="campaign-footer-actions">
                    <button id="campaign-back" class="campaign-footer-button">
                        BACK
                    </button>
                    <button id="logout-button" class="campaign-footer-button">
                        LOG OUT
                    </button>
                </div>
            </footer>
        </section>
    `;

    const screen = app.querySelector('.campaign-screen');
    const list = screen.querySelector('#campaign-list');
    const count = screen.querySelector('#campaign-count');
    const details = screen.querySelector('#campaign-details');
    const backButton = screen.querySelector('#campaign-back');
    const logoutButton = screen.querySelector('#logout-button');

    const moveSound = new Audio('/audio/pipboy-up.wav');
    const confirmSound = new Audio('/audio/pipboy-confirm.wav');

    moveSound.volume = 0.35;
    confirmSound.volume = 0.45;

    let campaigns = [];
    let selectedIndex = 0;
    let active = true;

    function playSound(sound) {
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }

    function cleanup() {
        active = false;
        window.removeEventListener('keydown', handleKeyDown);

        moveSound.pause();
        confirmSound.pause();
    }

    function goBack() {
        cleanup();

        if (onBack) {
            onBack();
        } else {
            window.location.reload();
        }
    }

    function enterCampaign(campaignRecord) {
        if (!campaignRecord) return;

        playSound(confirmSound);
        cleanup();

        const campaign = campaignRecord.campaigns;

        showCampaignDashboard({
            id: campaign.id,
            name: campaign.name,
            description: campaign.description,
            role: campaignRecord.role
        });
    }

    function updateDetails(record) {
        details.innerHTML = '';

        const label = document.createElement('span');
        label.className = 'campaign-overline';
        label.textContent = 'CAMPAIGN DATA';

        const heading = document.createElement('h2');
        heading.textContent = record.campaigns.name || 'UNTITLED CAMPAIGN';

        const description = document.createElement('p');
        description.textContent =
            record.campaigns.description || 'No campaign description available.';

        const role = document.createElement('div');
        role.className = 'campaign-role';
        role.textContent = `YOUR ROLE: ${(record.role || 'MEMBER').toUpperCase()}`;

        details.append(label, heading, description, role);
    }

    function selectCampaign(index, playMoveSound = true) {
        if (!campaigns.length) return;

        selectedIndex = Math.max(0, Math.min(index, campaigns.length - 1));

        const rows = list.querySelectorAll('.campaign-row');

        rows.forEach((row, rowIndex) => {
            const selected = rowIndex === selectedIndex;

            row.classList.toggle('selected', selected);
            row.setAttribute('aria-selected', String(selected));
        });

        updateDetails(campaigns[selectedIndex]);

        if (playMoveSound) {
            playSound(moveSound);
        }
    }

    function renderCampaigns() {
        list.innerHTML = '';
        count.textContent = `${campaigns.length} FOUND`;

        if (!campaigns.length) {
            list.innerHTML = `
                <div class="campaign-empty">
                    <span class="campaign-empty-symbol">!</span>
                    <h2>NO CAMPAIGNS FOUND</h2>
                    <p>You are not currently a member of any campaigns.</p>
                    <p class="campaign-empty-hint">
                        Campaigns you join will appear here.
                    </p>
                </div>
            `;

            details.innerHTML = `
                <span class="campaign-overline">CAMPAIGN DATA</span>
                <h2>NO DATA AVAILABLE</h2>
                <p>There are no saved campaigns associated with this account.</p>
            `;

            return;
        }

        campaigns.forEach((record, index) => {
            const campaign = record.campaigns;

            const row = document.createElement('div');
            row.className = 'campaign-row';
            row.setAttribute('role', 'option');
            row.setAttribute('aria-selected', 'false');
            row.tabIndex = 0;

            const number = document.createElement('span');
            number.className = 'campaign-row-number';
            number.textContent = String(index + 1).padStart(2, '0');

            const information = document.createElement('div');
            information.className = 'campaign-row-information';

            const name = document.createElement('span');
            name.className = 'campaign-row-name';
            name.textContent = campaign.name || 'UNTITLED CAMPAIGN';

            const description = document.createElement('span');
            description.className = 'campaign-row-description';
            description.textContent =
                campaign.description || 'NO DESCRIPTION AVAILABLE';

            information.append(name, description);

            const role = document.createElement('span');
            role.className = 'campaign-row-role';
            role.textContent = (record.role || 'MEMBER').toUpperCase();

            row.append(number, information, role);

            row.addEventListener('click', () => {
                selectCampaign(index);
            });

            row.addEventListener('dblclick', () => {
                enterCampaign(record);
            });

            row.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    enterCampaign(record);
                }
            });

            list.appendChild(row);
        });

        // Automatically highlight the first campaign.
        selectCampaign(0, false);
    }

    async function loadCampaigns() {
        list.innerHTML = '<p class="campaign-status">ACCESSING DATABASE...</p>';
        count.textContent = 'SEARCHING...';

        try {
            const records = await getUserCampaigns();

            if (!active) return;

            campaigns = (records || []).filter(
                record => record.campaigns
            );

            renderCampaigns();
        } catch (error) {
            console.error('Failed to load campaigns:', error);

            if (!active) return;

            count.textContent = 'CONNECTION ERROR';
            list.innerHTML = '';

            const errorMessage = document.createElement('p');
            errorMessage.className = 'campaign-status campaign-error';
            errorMessage.textContent =
                `UNABLE TO LOAD CAMPAIGNS: ${error.message}`;

            const retryButton = document.createElement('button');
            retryButton.className = 'campaign-retry';
            retryButton.textContent = 'RETRY CONNECTION';
            retryButton.addEventListener('click', loadCampaigns);

            list.append(errorMessage, retryButton);

            details.innerHTML = `
                <span class="campaign-overline">SYSTEM STATUS</span>
                <h2>CONNECTION FAILED</h2>
                <p>Unable to retrieve campaign data. Check the database connection and try again.</p>
            `;
        }
    }

    function handleKeyDown(event) {
        if (!active) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            selectCampaign(selectedIndex + 1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            selectCampaign(selectedIndex - 1);
        } else if (event.key === 'Enter') {
            if (campaigns.length) {
                event.preventDefault();
                enterCampaign(campaigns[selectedIndex]);
            }
        } else if (event.key === 'Escape') {
            event.preventDefault();
            goBack();
        }
    }

    backButton.addEventListener('click', goBack);

    logoutButton.addEventListener('click', async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error('Logout failed:', error);
            return;
        }

        cleanup();
        window.location.reload();
    });

    window.addEventListener('keydown', handleKeyDown);

    await loadCampaigns();
}
