
import { supabase } from './supabase.js';
import { showCampaignSelection } from '../campaigns/CampaignSelection.js';

export function showLoginScreen() {

    const app = document.getElementById('app');

    app.innerHTML = `
        <section id="login-screen">

            <h1>Virtual Tabletop</h1>

            <form id="login-form">

                <div>
                    <label for="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        required
                    >
                </div>

                <div>
                    <label for="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        required
                    >
                </div>

                <button type="submit">Login</button>

            </form>

            <p id="login-message"></p>

        </section>
    `;

    const loginForm = document.getElementById('login-form');
    const loginMessage = document.getElementById('login-message');

    loginForm.addEventListener('submit', async (event) => {

        event.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        loginMessage.textContent = 'Logging in...';

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            loginMessage.textContent = error.message;
            return;
        }

        showCampaignSelection();

    });

}
