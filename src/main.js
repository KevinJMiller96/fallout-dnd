import './style.css';
import './tabletop/styles.css';
import './styles/main-menu.css';

import { MainMenu } from './screens/MainMenu.js';
import { VirtualSpace } from './tabletop/VirtualSpace.js';

const container = document.getElementById('app');

let virtualSpace = null;

const mainMenu = new MainMenu(container, {
    onQuickStart: async () => {
        mainMenu.destroy();

        virtualSpace = new VirtualSpace(container);
        await virtualSpace.initialize();
    }
});