import '../styles/character.css';
export class CharacterCreation {
    
    constructor(options = {}) {
        this.onBack = options.onBack ?? (() => {});
        this.step = 1;
        this.selectedOrigin = null;

        this.origins = [
            'Brotherhood of Steel',
            'Ghoul',
            'Super Mutant',
            'Mr. Handy',
            'Survivor',
            'Vault Dweller'
        ];

        this.special = {
            STR: 5, PER: 5, END: 5, CHA: 5,
            INT: 5, AGI: 5, LCK: 5
        };

        this.skills = [
            'Athletics', 'Barter', 'Big Guns',
            'Energy Weapons', 'Explosives', 'Lockpick',
            'Medicine', 'Melee Weapons', 'Pilot',
            'Repair', 'Science', 'Small Guns',
            'Sneak', 'Speech', 'Survival',
            'Throwing', 'Unarmed'
        ];

        this.skillRanks = {};
        this.taggedSkills = [];

        this.level = 1;
        this.selectedPerk = null;
        this.selectedPerkRank = 1;

        this.perks = [
            {
                id: 'action-boy',
                name: 'Action Boy',
                ranks: 1,
                requirements: 'None',
                description:
                    'When spending AP for an additional major action, you do not suffer the skill test.'
            },
            {
                id: 'adamantium-skeleton',
                name: 'Adamantium Skeleton',
                ranks: 3,
                requirements: 'END 7, Level 1+',
                description:
                    'When you suffer damage, the amount needed to inflict a critical hit increases by your rank.'
            }
        ];


        this.selectedEquipmentPackage = 'default';

this.handyAttachments = [
    'Pincer',
    'Flamer',
    'Saw'
];

this.equipmentPackages = {
    'Brotherhood of Steel': {
        default: {
            name: 'Brotherhood Initiate',
            items: [
                { name: '10mm Pistol', type: 'Weapon', weight: 3 },
                { name: 'Combat Knife', type: 'Weapon', weight: 2 },
                { name: 'Brotherhood Combat Armor', type: 'Armor', weight: 15 },
                { name: '10mm Ammunition', type: 'Ammunition', weight: 2 },
                { name: 'Stimpak', type: 'Medical', weight: 0.5 },
                { name: 'Brotherhood Holotag', type: 'Miscellaneous', weight: 0 }
            ]
        },
        scribe: {
            name: 'Brotherhood Scribe',
            items: [
                { name: 'Laser Pistol', type: 'Weapon', weight: 3 },
                { name: 'Utility Knife', type: 'Weapon', weight: 1 },
                { name: 'Scribe Robes', type: 'Armor', weight: 5 },
                { name: 'Laser Cells', type: 'Ammunition', weight: 1 },
                { name: 'Stimpak', type: 'Medical', weight: 0.5 },
                { name: 'Science Toolkit', type: 'Miscellaneous', weight: 8 },
                { name: 'Brotherhood Holotag', type: 'Miscellaneous', weight: 0 }
            ]
        }
    },

    'Ghoul': {
        default: {
            name: 'Wasteland Survivor',
            items: [
                { name: 'Pipe Rifle', type: 'Weapon', weight: 8 },
                { name: 'Machete', type: 'Weapon', weight: 4 },
                { name: 'Worn Leather Armor', type: 'Armor', weight: 10 },
                { name: 'Pipe Rifle Ammunition', type: 'Ammunition', weight: 2 },
                { name: 'Stimpak', type: 'Medical', weight: 0.5 },
                { name: 'Water Canteen', type: 'Miscellaneous', weight: 2 },
                { name: 'Scrap Toolkit', type: 'Miscellaneous', weight: 5 }
            ]
        }
    },

    'Super Mutant': {
        default: {
            name: 'Super Mutant Scavenger',
            items: [
                { name: 'Super Sledge', type: 'Weapon', weight: 20 },
                { name: 'Heavy Scrap Armor', type: 'Armor', weight: 25 },
                { name: 'Hunting Rifle', type: 'Weapon', weight: 12 },
                { name: 'Rifle Ammunition', type: 'Ammunition', weight: 3 },
                { name: 'Stimpak', type: 'Medical', weight: 0.5 },
                { name: 'Scavenged Supplies', type: 'Miscellaneous', weight: 5 }
            ]
        }
    },

    'Mr. Handy': {
        default: {
            name: 'Mr. Handy Utility Package',
            items: [
                { name: 'Mr. Handy Chassis', type: 'Armor', weight: 0 },
                { name: 'Fusion Core', type: 'Power', weight: 0 },
                { name: 'Repair Toolkit', type: 'Miscellaneous', weight: 10 },
                { name: 'Spare Parts', type: 'Miscellaneous', weight: 5 }
            ]
        }
    },

    'Survivor': {
        default: {
            name: 'Wastelander',
            items: [
                { name: 'Pipe Pistol', type: 'Weapon', weight: 3 },
                { name: 'Machete', type: 'Weapon', weight: 4 },
                { name: 'Leather Armor', type: 'Armor', weight: 10 },
                { name: 'Pistol Ammunition', type: 'Ammunition', weight: 2 },
                { name: 'Stimpak', type: 'Medical', weight: 0.5 },
                { name: 'Water Canteen', type: 'Miscellaneous', weight: 2 },
                { name: 'Survival Supplies', type: 'Miscellaneous', weight: 5 }
            ]
        }
    },

    'Vault Dweller': {
        default: {
            name: 'Vault Equipment Kit',
            items: [
                { name: '10mm Pistol', type: 'Weapon', weight: 3 },
                { name: 'Vault Utility Knife', type: 'Weapon', weight: 2 },
                { name: 'Vault Jumpsuit', type: 'Armor', weight: 2 },
                { name: '10mm Ammunition', type: 'Ammunition', weight: 2 },
                { name: 'Stimpak', type: 'Medical', weight: 0.5 },
                { name: 'Pip-Boy', type: 'Miscellaneous', weight: 0 },
                { name: 'Vault Survival Supplies', type: 'Miscellaneous', weight: 5 }
            ]
        }
    }
};

        this.element = document.createElement('div');
        this.element.classList.add('crt-screen');

        this.element.style.cssText = `
            position:fixed;
            inset:0;
            z-index:999999;
            width:100vw;
            height:100vh;
            background:#080d09;
            color:#7cff9b;
            font-family:monospace;
            display:flex;
            flex-direction:column;
            padding:40px;
            box-sizing:border-box;
            overflow-y:auto;
        `;

        document.body.appendChild(this.element);

        this.handleKeyDown = this.handleKeyDown.bind(this);
        window.addEventListener('keydown', this.handleKeyDown);

        this.render();
    }

    getSpecialPoints() {
        return 5 - Object.values(this.special)
            .reduce((total, value) => total + value - 5, 0);
    }

    getMaxSpecial(stat) {
        return this.selectedOrigin === 'Super Mutant' &&
            (stat === 'STR' || stat === 'END') ? 12 : 10;
    }

    getTagLimit() {
        return 3 + (
            ['Vault Dweller', 'Brotherhood of Steel']
                .includes(this.selectedOrigin) ? 1 : 0
        );
    }

    getSkillPointPool() {
        return 9 + this.special.INT;
    }

    getSkillPointsSpent() {
        return this.skills.reduce((total, skill) => {
            const rank = this.skillRanks[skill] ?? 0;
            const startingRank = this.taggedSkills.includes(skill) ? 2 : 0;
            return total + Math.max(0, rank - startingRank);
        }, 0);
    }

    getRemainingSkillPoints() {
        return this.getSkillPointPool() - this.getSkillPointsSpent();
    }

    initializeSkills() {
        this.skillRanks = {};
        this.taggedSkills = [];

        this.skills.forEach(skill => {
            this.skillRanks[skill] = 0;
        });
    }

    getStatName(stat) {
        return {
            STR:'Strength', PER:'Perception', END:'Endurance',
            CHA:'Charisma', INT:'Intelligence', AGI:'Agility',
            LCK:'Luck'
        }[stat];
    }

    getMeleeDamage() {
        const strength = this.special.STR;

        if (strength >= 12) return 3;
        if (strength >= 9) return 2;
        if (strength >= 7) return 1;

        return 0;
    }

    getCarryWeight() {
        if (this.selectedOrigin === 'Mr. Handy') {
            return 150;
        }

        return 150 + (10 * this.special.STR);
    }

    getDerivedStats() {
        return {
            health: this.special.END + this.special.LCK,
            defense: this.special.AGI >= 9 ? 2 : 1,
            initiative: this.special.PER + this.special.AGI,
            meleeDamage: this.getMeleeDamage(),
            carryWeight: this.getCarryWeight(),
            physicalDR: 0,
            energyDR: 0,
            radiationDR: 0,
            poisonDR: 0
        };
    }

    header(title, subtitle) {
        return `
            <header style="text-align:center;margin-bottom:35px;">
                <div style="letter-spacing:4px;">FALLOUT 25 // VAULT-TEC TERMINAL</div>
                <h1 style="font-size:42px;letter-spacing:6px;">${title}</h1>
                <p>${subtitle}</p>
                <p>ORIGIN: ${this.selectedOrigin ?? 'UNSELECTED'}</p>
            </header>
        `;
    }

    buttonStyle() {
        return `
            padding:10px 14px;
            background:#111b13;
            border:1px solid #5a9869;
            color:#7cff9b;
            font-family:monospace;
            cursor:pointer;
        `;
    }

    panelStyle() {
        return 'padding:18px;background:#101a12;border:1px solid #5a9869;';
    }

    footer() {
        return `
            <footer style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                margin-top:30px;
                border-top:1px solid #5a9869;
                padding-top:20px;
            ">
                <button data-action="back" style="${this.buttonStyle()}">
                    [ ESC ] BACK
                </button>

                <span>FALLOUT 25 // CHARACTER SYSTEM</span>

                <button data-action="continue" style="${this.buttonStyle()}">
                    CONTINUE
                </button>
            </footer>
        `;
    }

    render() {
        if (this.step === 1) this.renderOrigin();
        if (this.step === 2) this.renderSpecial();
        if (this.step === 3) this.renderSkills();
        if (this.step === 4) this.renderPerks();
        if (this.step === 5) this.renderDerivedStats();
        if (this.step === 6) this.renderEquipment();
    }

    renderOrigin() {
        this.element.innerHTML = `
            ${this.header('CHARACTER CREATION', 'STEP 01 — SELECT YOUR ORIGIN')}

            <div style="
                display:grid;
                grid-template-columns:350px 1fr;
                gap:30px;
                width:100%;
                max-width:1100px;
                margin:auto;
                flex:1;
            ">
                <div>
                    ${this.origins.map(origin => `
                        <button data-origin="${origin}" style="
                            display:block;
                            width:100%;
                            padding:20px;
                            margin-bottom:12px;
                            text-align:left;
                            background:${this.selectedOrigin === origin ? '#25452d' : '#111b13'};
                            border:1px solid #5a9869;
                            color:#7cff9b;
                            font-family:monospace;
                            font-size:16px;
                            cursor:pointer;
                        ">
                            ${origin}
                        </button>
                    `).join('')}
                </div>

                <div style="${this.panelStyle()}">
                    <h2>${this.selectedOrigin ?? 'AWAITING SELECTION'}</h2>
                    <p>${this.selectedOrigin ? 'Origin selected.' : 'Select an origin to begin.'}</p>
                </div>
            </div>

            ${this.footer()}
        `;

        this.attachEvents();
    }

    renderSpecial() {
        this.element.innerHTML = `
            ${this.header('SPECIAL ALLOCATION', 'STEP 02 — DEFINE YOUR ATTRIBUTES')}

            <div style="max-width:850px;width:100%;margin:0 auto;flex:1;">
                <div style="${this.panelStyle()}margin-bottom:25px;">
                    AVAILABLE SPECIAL POINTS
                    <strong style="float:right;font-size:28px;">
                        ${this.getSpecialPoints()}
                    </strong>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;">
                    ${Object.entries(this.special).map(([stat, value]) => `
                        <div style="
                            display:flex;
                            align-items:center;
                            justify-content:space-between;
                            padding:18px;
                            background:#101a12;
                            border:1px solid #5a9869;
                        ">
                            <div>
                                <strong style="font-size:22px;">${stat}</strong>
                                <div>${this.getStatName(stat)}</div>
                            </div>

                            <div style="display:flex;align-items:center;gap:15px;">
                                <button data-stat="${stat}" data-change="-1"
                                    style="${this.buttonStyle()}">−</button>

                                <strong style="font-size:24px;">${value}</strong>

                                <button data-stat="${stat}" data-change="1"
                                    style="${this.buttonStyle()}">+</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            ${this.footer()}
        `;

        this.attachEvents();
    }

    renderSkills() {
        this.element.innerHTML = `
            ${this.header('SKILL ALLOCATION', 'STEP 03 — TAG SKILLS AND DISTRIBUTE RANKS')}

            <div style="max-width:1000px;width:100%;margin:0 auto;flex:1;">
                <div style="display:flex;gap:20px;margin-bottom:20px;">
                    <div style="${this.panelStyle()}flex:1;">
                        TAGGED SKILLS: ${this.taggedSkills.length} / ${this.getTagLimit()}
                    </div>

                    <div style="${this.panelStyle()}flex:1;">
                        SKILL POINTS: ${this.getRemainingSkillPoints()} / ${this.getSkillPointPool()} REMAINING
                    </div>
                </div>

                <p style="opacity:0.7;margin-bottom:20px;">
                    Tagged skills begin at rank 2. Spend remaining points to increase ranks.
                </p>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    ${this.skills.map(skill => {
                        const tagged = this.taggedSkills.includes(skill);

                        return `
                            <div style="
                                display:flex;
                                align-items:center;
                                justify-content:space-between;
                                padding:14px;
                                background:#101a12;
                                border:1px solid ${tagged ? '#7cff9b' : '#355b3e'};
                            ">
                                <div>
                                    <strong>${skill}</strong>
                                    ${tagged ? '<div style="font-size:11px;">TAGGED</div>' : ''}
                                </div>

                                <div style="display:flex;align-items:center;gap:8px;">
                                    <button data-tag="${skill}" style="${this.buttonStyle()}">
                                        ${tagged ? 'UNTAG' : 'TAG'}
                                    </button>

                                    <button data-skill="${skill}" data-change="-1"
                                        style="${this.buttonStyle()}">−</button>

                                    <strong style="min-width:18px;text-align:center;">
                                        ${this.skillRanks[skill]}
                                    </strong>

                                    <button data-skill="${skill}" data-change="1"
                                        style="${this.buttonStyle()}">+</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            ${this.footer()}
        `;

        this.attachEvents();
    }

    renderPerks() {
        this.element.innerHTML = `
            ${this.header('PERK SELECTION', 'STEP 04 — CHOOSE YOUR PERK')}

            <div style="max-width:950px;width:100%;margin:0 auto;flex:1;">
                <div style="${this.panelStyle()}margin-bottom:25px;">
                    <strong>AVAILABLE PERK POINTS</strong>
                    <span style="float:right;">1 PERK SELECTION</span>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
                    ${this.perks.map(perk => {
                        const eligible =
                            perk.id !== 'adamantium-skeleton' ||
                            (this.special.END >= 7 && this.level >= 1);

                        const selected = this.selectedPerk === perk.id;

                        return `
                            <div style="
                                padding:25px;
                                background:${selected ? '#25452d' : '#101a12'};
                                border:1px solid ${selected ? '#7cff9b' : '#5a9869'};
                                opacity:${eligible ? 1 : 0.45};
                            ">
                                <h2>${perk.name}</h2>
                                <p>${perk.description}</p>

                                <p style="margin-top:20px;">
                                    RANKS: ${perk.ranks}<br>
                                    REQUIREMENTS: ${perk.requirements}
                                </p>

                                ${perk.id === 'adamantium-skeleton' ? `
                                    <div style="margin:20px 0;">
                                        <label>SELECT RANK</label>
                                        <select data-perk-rank style="
                                            display:block;
                                            margin-top:8px;
                                            padding:10px;
                                            background:#080d09;
                                            color:#7cff9b;
                                            border:1px solid #5a9869;
                                            font-family:monospace;
                                        ">
                                            ${[1, 2, 3].map(rank => `
                                                <option value="${rank}"
                                                    ${this.selectedPerkRank === rank ? 'selected' : ''}>
                                                    Rank ${rank}
                                                </option>
                                            `).join('')}
                                        </select>
                                    </div>
                                ` : ''}

                                <button data-perk="${perk.id}"
                                    ${eligible ? '' : 'disabled'}
                                    style="${this.buttonStyle()}width:100%;margin-top:10px;">
                                    ${selected ? 'SELECTED' : eligible ? 'SELECT PERK' : 'REQUIREMENTS NOT MET'}
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>

                ${this.selectedPerk ? `
                    <p style="text-align:center;margin-top:25px;">
                        SELECTED: ${this.perks.find(p => p.id === this.selectedPerk).name}
                        ${this.selectedPerk === 'adamantium-skeleton' ? `— RANK ${this.selectedPerkRank}` : ''}
                    </p>
                ` : ''}
            </div>

            ${this.footer()}
        `;

        this.attachEvents();
    }

    renderDerivedStats() {
        const stats = this.getDerivedStats();

        const statCard = (label, value, description = '') => `
            <div style="
                padding:20px;
                background:#101a12;
                border:1px solid #5a9869;
            ">
                <div style="font-size:12px;opacity:0.7;">${label}</div>
                <strong style="display:block;font-size:30px;margin:8px 0;">
                    ${value}
                </strong>
                ${description ? `<div style="font-size:12px;opacity:0.7;">${description}</div>` : ''}
            </div>
        `;

        let originNotes = '';

        if (this.selectedOrigin === 'Ghoul') {
            originNotes = `
                <p>RADIATION IMMUNITY</p>
                <p>Heals 1 HP for every 3 Rads received.</p>
            `;
        } else if (this.selectedOrigin === 'Super Mutant') {
            originNotes = `
                <p>SUPER MUTANT</p>
                <p>Maximum STR and END: 12.</p>
                <p>Only armor designed for Super Mutants can be worn.</p>
            `;
        } else if (this.selectedOrigin === 'Mr. Handy') {
            originNotes = `
                <p>MR. HANDY</p>
                <p>Immune to radiation and poison.</p>
                <p>Cannot recover HP without repairs.</p>
                <p>Maximum carry weight: 150 lbs before armor.</p>
            `;
        } else if (this.selectedOrigin === 'Vault Dweller') {
            originNotes = `
                <p>VAULT DWELLER</p>
                <p>Reduced difficulty on Endurance tests to resist disease.</p>
            `;
        }

        const selectedPerk = this.perks.find(
            perk => perk.id === this.selectedPerk
        );

        this.element.innerHTML = `
            ${this.header('CHARACTER SUMMARY', 'STEP 05 — REVIEW YOUR CHARACTER')}

            <div style="max-width:1100px;width:100%;margin:0 auto;flex:1;">

                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    COMBAT STATISTICS
                </h2>

                <div style="
                    display:grid;
                    grid-template-columns:repeat(3,1fr);
                    gap:12px;
                    margin-bottom:30px;
                ">
                    ${statCard('HEALTH', stats.health, 'END + LCK')}
                    ${statCard('DEFENSE', stats.defense)}
                    ${statCard('INITIATIVE', stats.initiative, 'PER + AGI')}
                    ${statCard('MELEE DAMAGE', `+${stats.meleeDamage}`)}
                    ${statCard('CARRY WEIGHT', `${stats.carryWeight} lbs`)}
                    ${statCard('LEVEL', this.level)}
                </div>

                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    DAMAGE RESISTANCE
                </h2>

                <div style="
                    display:grid;
                    grid-template-columns:repeat(4,1fr);
                    gap:12px;
                    margin-bottom:30px;
                ">
                    ${statCard('PHYSICAL DR', stats.physicalDR)}
                    ${statCard('ENERGY DR', stats.energyDR)}
                    ${statCard('RADIATION DR', stats.radiationDR)}
                    ${statCard('POISON DR', stats.poisonDR)}
                </div>

                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    SPECIAL ATTRIBUTES
                </h2>

                <div style="
                    display:grid;
                    grid-template-columns:repeat(7,1fr);
                    gap:10px;
                    margin-bottom:30px;
                ">
                    ${Object.entries(this.special).map(([stat, value]) => `
                        <div style="text-align:center;padding:15px;background:#101a12;border:1px solid #5a9869;">
                            <div style="font-size:12px;">${stat}</div>
                            <strong style="font-size:28px;">${value}</strong>
                        </div>
                    `).join('')}
                </div>

                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    SKILLS
                </h2>

                <div style="
                    display:grid;
                    grid-template-columns:repeat(3,1fr);
                    gap:8px;
                    margin-bottom:30px;
                ">
                    ${this.skills.map(skill => `
                        <div style="
                            padding:10px;
                            background:#101a12;
                            border:1px solid ${this.taggedSkills.includes(skill) ? '#7cff9b' : '#355b3e'};
                            display:flex;
                            justify-content:space-between;
                        ">
                            <span>${skill}</span>
                            <strong>
                                ${this.skillRanks[skill]}
                                ${this.taggedSkills.includes(skill) ? ' ★' : ''}
                            </strong>
                        </div>
                    `).join('')}
                </div>

                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    SELECTED PERK
                </h2>

                <div style="${this.panelStyle()}margin-bottom:30px;">
                    <h3>${selectedPerk?.name ?? 'None selected'}</h3>
                    <p>${selectedPerk?.description ?? ''}</p>
                    ${this.selectedPerk === 'adamantium-skeleton'
                        ? `<p>Selected Rank: ${this.selectedPerkRank}</p>`
                        : ''}
                </div>

                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    ORIGIN TRAITS
                </h2>

                <div style="${this.panelStyle()}margin-bottom:20px;">
                    ${originNotes || '<p>Origin-specific traits will be displayed here.</p>'}
                </div>
            </div>

            ${this.footer()}
        `;

        this.attachEvents();
    }


getCurrentEquipmentPackage() {
    const packages = this.equipmentPackages[this.selectedOrigin];

    return packages[this.selectedEquipmentPackage] ?? packages.default;
}

getEquipmentWeight() {
    const equipment = this.getCurrentEquipmentPackage();

    let weight = equipment.items.reduce(
        (total, item) => total + item.weight,
        0
    );

    return weight;
}

renderEquipment() {
    const packages = this.equipmentPackages[this.selectedOrigin];
    const equipment = this.getCurrentEquipmentPackage();
    const weight = this.getEquipmentWeight();

    const isBrotherhood = this.selectedOrigin === 'Brotherhood of Steel';
    const isHandy = this.selectedOrigin === 'Mr. Handy';

    this.element.innerHTML = `
        ${this.header('EQUIPMENT REQUISITION', 'STEP 06 — SELECT YOUR STARTING EQUIPMENT')}

        <div style="max-width:1100px;width:100%;margin:0 auto;flex:1;">

            <div style="
                display:flex;
                justify-content:space-between;
                gap:20px;
                margin-bottom:25px;
            ">
                <div style="${this.panelStyle()}flex:1;">
                    <div style="opacity:0.7;font-size:12px;">CHARACTER ORIGIN</div>
                    <h2>${this.selectedOrigin}</h2>
                </div>

                <div style="${this.panelStyle()}flex:1;">
                    <div style="opacity:0.7;font-size:12px;">TOTAL EQUIPMENT WEIGHT</div>
                    <h2>${weight} lbs</h2>
                    <div>Carry limit: ${this.getCarryWeight()} lbs</div>
                </div>
            </div>

            ${isBrotherhood ? `
                <h2>SELECT YOUR BROTHERHOOD ROLE</h2>

                <div style="display:flex;gap:15px;margin-bottom:25px;">
                    <button data-package="default"
                        style="${this.buttonStyle()}flex:1;background:${this.selectedEquipmentPackage === 'default' ? '#25452d' : '#111b13'};">
                        BROTHERHOOD INITIATE
                    </button>

                    <button data-package="scribe"
                        style="${this.buttonStyle()}flex:1;background:${this.selectedEquipmentPackage === 'scribe' ? '#25452d' : '#111b13'};">
                        BROTHERHOOD SCRIBE
                    </button>
                </div>
            ` : ''}

            <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                ${equipment.name.toUpperCase()}
            </h2>

            <div style="
                display:grid;
                grid-template-columns:1fr 1fr;
                gap:12px;
                margin:20px 0 30px;
            ">
                ${equipment.items.map(item => `
                    <div style="
                        padding:18px;
                        background:#101a12;
                        border:1px solid #355b3e;
                    ">
                        <div style="font-size:11px;opacity:0.7;">
                            ${item.type.toUpperCase()}
                        </div>
                        <strong style="display:block;margin:8px 0;">
                            ${item.name}
                        </strong>
                        <div style="font-size:12px;opacity:0.7;">
                            Weight: ${item.weight} lbs
                        </div>
                    </div>
                `).join('')}
            </div>

            ${isHandy ? `
                <h2 style="border-bottom:1px solid #5a9869;padding-bottom:10px;">
                    ARM ATTACHMENTS
                </h2>

                <p>Select your three starting arm attachments.</p>

                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin:20px 0;">
                    ${this.handyAttachments.map((attachment, index) => `
                        <div style="${this.panelStyle()}">
                            <label>ARM ${index + 1}</label>
                            <select data-handy-arm="${index}" style="
                                display:block;
                                width:100%;
                                padding:12px;
                                margin-top:10px;
                                background:#080d09;
                                color:#7cff9b;
                                border:1px solid #5a9869;
                                font-family:monospace;
                            ">
                                ${[
                                    'Pincer',
                                    'Flamer',
                                    'Saw',
                                    'Laser',
                                    'Grappling Hook',
                                    'Sensor'
                                ].map(option => `
                                    <option value="${option}" ${attachment === option ? 'selected' : ''}>
                                        ${option}
                                    </option>
                                `).join('')}
                            </select>
                        </div>
                    `).join('')}
                </div>

                <p style="opacity:0.7;">
                    Weapon attachments receive 20 additional ammunition.
                    Without a pincer, you cannot manipulate objects or perform
                    the related physical tasks described by your origin.
                </p>
            ` : ''}

            <div style="${this.panelStyle()}margin-top:25px;">
                <h3>REQUISITION NOTES</h3>
                <p>
                    This is your provisional starting equipment package.
                    Individual item statistics and equipment rules will be
                    refined later.
                </p>
            </div>
        </div>

        ${this.footer()}
    `;

    this.attachEvents();
}


    attachEvents() {

this.element.querySelectorAll('[data-package]').forEach(button => {
    button.addEventListener('click', () => {
        this.selectedEquipmentPackage = button.dataset.package;
        this.render();
    });
});

this.element.querySelectorAll('[data-handy-arm]').forEach(select => {
    select.addEventListener('change', () => {
        const index = Number(select.dataset.handyArm);
        this.handyAttachments[index] = select.value;
        this.render();
    });
});


        this.element.querySelectorAll('[data-origin]').forEach(button => {
            button.addEventListener('click', () => {
                this.selectedOrigin = button.dataset.origin;
                this.render();
            });
        });

        this.element.querySelectorAll('[data-stat]').forEach(button => {
            button.addEventListener('click', () => {
                const stat = button.dataset.stat;
                const change = Number(button.dataset.change);
                const next = this.special[stat] + change;

                if (next < 0 || next > this.getMaxSpecial(stat)) return;
                if (change > 0 && this.getSpecialPoints() <= 0) return;

                this.special[stat] = next;
                this.render();
            });
        });

        this.element.querySelectorAll('[data-tag]').forEach(button => {
            button.addEventListener('click', () => {
                const skill = button.dataset.tag;

                if (this.taggedSkills.includes(skill)) {
                    this.taggedSkills = this.taggedSkills.filter(item => item !== skill);
                    this.skillRanks[skill] = 0;
                } else {
                    if (this.taggedSkills.length >= this.getTagLimit()) return;

                    this.taggedSkills.push(skill);
                    this.skillRanks[skill] = 2;
                }

                this.render();
            });
        });

        this.element.querySelectorAll('[data-skill]').forEach(button => {
            button.addEventListener('click', () => {
                const skill = button.dataset.skill;
                const change = Number(button.dataset.change);
                const minimum = this.taggedSkills.includes(skill) ? 2 : 0;
                const next = this.skillRanks[skill] + change;

                if (next < minimum || next > 6) return;
                if (change > 0 && this.getRemainingSkillPoints() <= 0) return;

                this.skillRanks[skill] = next;
                this.render();
            });
        });

        this.element.querySelectorAll('[data-perk]').forEach(button => {
            button.addEventListener('click', () => {
                this.selectedPerk = button.dataset.perk;
                this.render();
            });
        });

        const rankSelect = this.element.querySelector('[data-perk-rank]');

        if (rankSelect) {
            rankSelect.addEventListener('change', () => {
                this.selectedPerkRank = Number(rankSelect.value);
            });
        }

        this.element.querySelector('[data-action="back"]')
            .addEventListener('click', () => this.back());

        this.element.querySelector('[data-action="continue"]')
            .addEventListener('click', () => this.continue());
    }

    continue() {
        if (this.step === 1 && this.selectedOrigin) {
            this.step = 2;
            this.render();
            return;
        }

        if (this.step === 2) {
            if (this.getSpecialPoints() !== 0) return;

            this.initializeSkills();
            this.step = 3;
            this.render();
            return;
        }

        if (this.step === 3) {
            this.step = 4;
            this.render();
            return;
        }

        if (this.step === 4 && this.selectedPerk) {
            this.step = 5;
            this.render();
            return;
        }

        if (this.step === 5) {
            console.log('Character ready for equipment:', {
                origin: this.selectedOrigin,
                special: this.special,
                taggedSkills: this.taggedSkills,
                skillRanks: this.skillRanks,
                perk: this.selectedPerk,
                perkRank: this.selectedPerkRank,
                derivedStats: this.getDerivedStats()
            });
        }
if (this.step === 5) {
    this.step = 6;
    this.render();
    return;
}

if (this.step === 6) {
    const equipment = this.getCurrentEquipmentPackage();

    console.log('Character ready:', {
        origin: this.selectedOrigin,
        special: this.special,
        taggedSkills: this.taggedSkills,
        skillRanks: this.skillRanks,
        perk: this.selectedPerk,
        perkRank: this.selectedPerkRank,
        equipmentPackage: equipment,
        handyAttachments: this.selectedOrigin === 'Mr. Handy'
            ? this.handyAttachments
            : null,
        equipmentWeight: this.getEquipmentWeight()
    });
}


    }
getCarryWeight() {
    if (this.selectedOrigin === 'Mr. Handy') return 150;

    return 150 + (10 * this.special.STR);
}
    back() {
        if (this.step > 1) {
            this.step--;
            this.render();
            return;
        }

        this.destroy();
        this.onBack();
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            this.back();
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            this.continue();
        }
    }

    destroy() {
        window.removeEventListener('keydown', this.handleKeyDown);
        this.element.remove();
    }
}
