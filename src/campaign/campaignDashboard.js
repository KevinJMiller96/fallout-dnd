
import { showCampaignSelection } from '../screens/CampaignSelection.js';
//import { showTabletop } from '../tabletop/tabletop.js';

export function showCampaignDashboard(campaign) {
    const app = document.querySelector('#app');

    app.innerHTML = `
        <section class="campaign-dashboard">
            <header class="dashboard-header">
                <button id="back-to-campaigns">
                    Back to Campaigns
                </button>

                <h1>${escapeHTML(campaign.name)}</h1>
                <p>${escapeHTML(campaign.description || 'No campaign description.')}</p>
            </header>

            <section class="dashboard-content">
                <div class="dashboard-card">
                    <h2>Campaign Overview</h2>
                    <p><strong>Campaign:</strong> ${escapeHTML(campaign.name)}</p>
                    <p><strong>Your Role:</strong> ${escapeHTML(campaign.role)}</p>
                </div>

                <div class="dashboard-card">
                    <h2>Tabletop</h2>
                    <p>Ready to continue your adventure?</p>
                    <button id="enter-tabletop">
                        Enter Tabletop
                    </button>
                </div>
            </section>
        </section>
    `;

    document
        .querySelector('#back-to-campaigns')
        .addEventListener('click', showCampaignSelection);

    document
        .querySelector('#enter-tabletop')
        .addEventListener('click', () => {
            document
                .querySelector('#enter-tabletop')
                .addEventListener('click', () => {
                    //showTabletop(campaign);
                });
        });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character]);
}
