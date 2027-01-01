// src/characters/data/perks.js

const perkList = [
    {
        id: 'action-boy-girl',
        name: 'Action Boy/Girl',
        ranks: 1,
        description: 'Avoid the increased difficulty normally applied to your second major action when spending AP.',
        requirements: {}
    },
    {
        id: 'adamantium-skeleton',
        name: 'Adamantium Skeleton',
        ranks: 3,
        description: 'Increases the damage threshold required to inflict a critical hit on you.',
        requirements: { special: { endurance: 7 }, level: 1, levelIncrease: 3 }
    },
    {
        id: 'adrenalin-rush',
        name: 'Adrenalin Rush',
        ranks: 1,
        description: 'When below maximum health, treat Strength as 10 for Strength tests and melee attacks.',
        requirements: { special: { strength: 7 } }
    },
    {
        id: 'animal-friend',
        name: 'Animal Friend',
        ranks: 2,
        description: 'Animals may hesitate to attack you. Higher ranks let you befriend and direct animals.',
        requirements: { special: { charisma: 6 }, level: 1, levelIncrease: 5 }
    },
    {
        id: 'aquaboy-aquagirl',
        name: 'Aquaboy/Aquagirl',
        ranks: 2,
        description: 'Gain protection from irradiated water and improved concealment while submerged.',
        requirements: { special: { endurance: 5 }, level: 1, levelIncrease: 5 }
    },
    {
        id: 'armorer',
        name: 'Armorer',
        ranks: 4,
        description: 'Unlocks progressively higher ranks of armor modifications.',
        requirements: { special: { strength: 5, intelligence: 6 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'awareness',
        name: 'Awareness',
        ranks: 1,
        description: 'Aiming at a nearby target reveals weaknesses and improves your next attack.',
        requirements: { special: { perception: 7 } }
    },
    {
        id: 'barbarian',
        name: 'Barbarian',
        ranks: 3,
        description: 'Improves your physical resilience.',
        requirements: { special: { strength: 6 }, level: 1, levelIncrease: 4 },
        needsVerification: true
    },
    {
        id: 'basher',
        name: 'Basher',
        ranks: 1,
        description: 'Your firearm-bashing melee attacks gain the Vicious damage effect.',
        requirements: { special: { strength: 6 } }
    },
    {
        id: 'better-criticals',
        name: 'Better Criticals',
        ranks: 1,
        description: 'Spend a Luck point to turn damage dealt to an enemy into a critical hit.',
        requirements: { special: { luck: 9 } }
    },
    {
        id: 'big-leagues',
        name: 'Big Leagues',
        ranks: 1,
        description: 'Your two-handed melee attacks gain the Vicious damage effect.',
        requirements: { special: { strength: 8 } }
    },
    {
        id: 'black-widow-lady-killer',
        name: 'Black Widow / Lady Killer',
        ranks: 1,
        description: 'Gain an advantage on social tests and attacks against characters of your chosen gender.',
        requirements: { special: { charisma: 6 } }
    },
    {
        id: 'blacksmith',
        name: 'Blacksmith',
        ranks: 3,
        description: 'Unlocks progressively higher ranks of melee weapon modifications.',
        requirements: { special: { strength: 6 }, level: 1, levelIncrease: 4 },
        needsVerification: true
    },
    {
        id: 'blitz',
        name: 'Blitz',
        ranks: 2,
        description: 'Gain an attack advantage when moving into reach of an enemy before making a melee attack.',
        requirements: { special: { agility: 9 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'bloody-mess',
        name: 'Bloody Mess',
        ranks: 1,
        description: 'Your critical hits have a chance to inflict an additional injury.',
        requirements: { special: { luck: 6 } }
    },
    {
        id: 'can-do',
        name: 'Can Do!',
        ranks: 1,
        description: 'Find an additional food item when scavenging locations containing food.',
        requirements: { special: { luck: 5 } }
    },
    {
        id: 'cap-collector',
        name: 'Cap Collector',
        ranks: 1,
        description: 'Improve the prices you receive when buying and selling goods.',
        requirements: { special: { charisma: 5 } }
    },
    {
        id: 'cautious-nature',
        name: 'Cautious Nature',
        ranks: 1,
        description: 'Reroll a die when buying additional dice for a skill test.',
        requirements: { special: { perception: 7 }, conflicts: ['daring-nature'] }
    },
    {
        id: 'center-mass',
        name: 'Center Mass',
        ranks: 1,
        description: 'Improve ranged attacks and target the torso without the usual difficulty increase.',
        requirements: { special: { agility: 7 } }
    },
    {
        id: 'chem-resistant',
        name: 'Chem Resistant',
        ranks: 2,
        description: 'Reduce or eliminate the risk of becoming addicted to chems.',
        requirements: { special: { endurance: 7 }, level: 1, levelIncrease: 5 }
    },
    {
        id: 'chemist',
        name: 'Chemist',
        ranks: 1,
        description: 'Chems you create last longer and you gain access to additional recipes.',
        requirements: { special: { intelligence: 7 } }
    },
    {
        id: 'commando',
        name: 'Commando',
        ranks: 2,
        description: 'Improves attacks made with automatic weapons.',
        requirements: { special: { agility: 7 }, level: 2, levelIncrease: 4 },
        needsVerification: true
    },
    {
        id: 'comprehension',
        name: 'Comprehension',
        ranks: 1,
        description: 'Gain a chance to use a magazine bonus an additional time.',
        requirements: { special: { intelligence: 6 } }
    },
    {
        id: 'concentrated-fire',
        name: 'Concentrated Fire',
        ranks: 1,
        description: 'Improve damage rolls when spending ammunition to increase ranged damage.',
        requirements: { special: { perception: 8, intelligence: 6 } }
    },
    {
        id: 'daring-nature',
        name: 'Daring Nature',
        ranks: 1,
        description: 'Reroll a die when giving the GM AP to buy additional dice for a skill test.',
        requirements: { special: { luck: 7 }, conflicts: ['cautious-nature'] }
    },
    {
        id: 'demolition-expert',
        name: 'Demolition Expert',
        ranks: 1,
        description: 'Improve attacks with explosive weapons and unlock explosive recipes.',
        requirements: { special: { perception: 6, agility: 6 } }
    },
    {
        id: 'dodger',
        name: 'Dodger',
        ranks: 1,
        description: 'Improves your ability to avoid incoming attacks.',
        requirements: { special: { agility: 7 }, level: 2 },
        needsVerification: true
    },
    {
        id: 'dogmeat',
        name: 'Dogmeat',
        ranks: 1,
        description: 'Gain a loyal dog companion who can assist you in the wasteland.',
        requirements: { special: { charisma: 5 } }
    },
    {
        id: 'entomologist',
        name: 'Entomologist',
        ranks: 1,
        description: 'Improve attacks against insect creatures.',
        requirements: { special: { intelligence: 7 } }
    },
    {
        id: 'fast-metabolism',
        name: 'Fast Metabolism',
        ranks: 1,
        description: 'Increase HP regained from sources other than resting.',
        requirements: { special: { endurance: 6 }, forbiddenOrigins: ['mister-handy', 'robot'] }
    },
    {
        id: 'faster-healing',
        name: 'Faster Healing',
        ranks: 1,
        description: 'Your first additional die when attempting to heal your own injuries is free.',
        requirements: { special: { endurance: 6 } }
    },
    {
        id: 'finesse',
        name: 'Finesse',
        ranks: 1,
        description: 'Once per combat encounter, reroll all damage dice on one damage roll.',
        requirements: { special: { agility: 9 } }
    },
    {
        id: 'fortune-finder',
        name: 'Fortune Finder',
        ranks: 1,
        description: 'Improve the amount of caps you discover while scavenging.',
        requirements: { special: { luck: 6 } },
        needsVerification: true
    },
    {
        id: 'ghost',
        name: 'Ghost',
        ranks: 1,
        description: 'Your first additional die on Sneak tests in shadows or darkness is free.',
        requirements: { special: { perception: 5, agility: 6 } }
    },
    {
        id: 'grim-reapers-sprint',
        name: "Grim Reaper's Sprint",
        ranks: 1,
        description: 'Killing an enemy can generate additional AP for your group.',
        requirements: { special: { luck: 8 } }
    },
    {
        id: 'gun-fu',
        name: 'Gun Fu',
        ranks: 3,
        description: 'Spend AP and ammunition to extend a successful ranged attack to additional targets.',
        requirements: { special: { agility: 10 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'gun-nut',
        name: 'Gun Nut',
        ranks: 3,
        description: 'Unlocks progressively higher ranks of firearm modifications.',
        requirements: { special: { intelligence: 6 }, level: 1, levelIncrease: 4 },
        needsVerification: true
    },
    {
        id: 'gunslinger',
        name: 'Gunslinger',
        ranks: 2,
        description: 'Improves attacks made with one-handed ranged weapons.',
        requirements: { special: { agility: 7 }, level: 2, levelIncrease: 4 },
        needsVerification: true
    },
    {
        id: 'hacker',
        name: 'Hacker',
        ranks: 1,
        description: 'Reduces the difficulty of tests to hack computers.',
        requirements: { special: { intelligence: 8 } }
    },
    {
        id: 'healer',
        name: 'Healer',
        ranks: 3,
        description: 'Increase the HP restored when using First Aid.',
        requirements: { special: { intelligence: 7 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'heave-ho',
        name: 'Heave Ho!',
        ranks: 1,
        description: 'Spend AP to increase the range of thrown weapon attacks.',
        requirements: { special: { strength: 8 } }
    },
    {
        id: 'hunter',
        name: 'Hunter',
        ranks: 1,
        description: 'Improve attacks against mutated animals.',
        requirements: { special: { endurance: 6 } }
    },
    {
        id: 'infiltrator',
        name: 'Infiltrator',
        ranks: 1,
        description: 'Reroll a die when attempting to pick a lock.',
        requirements: { special: { perception: 8 } }
    },
    {
        id: 'inspirational',
        name: 'Inspirational',
        ranks: 1,
        description: 'Increase the maximum number of AP your group can save.',
        requirements: { special: { charisma: 8 } }
    },
    {
        id: 'iron-fist',
        name: 'Iron Fist',
        ranks: 2,
        description: 'Improve unarmed damage and eventually add the Vicious damage effect.',
        requirements: { special: { strength: 6 }, level: 1, levelIncrease: 5 }
    },
    {
        id: 'junktown-jerky-vendor',
        name: 'Junktown Jerky Vendor',
        ranks: 1,
        description: 'Reduce the difficulty of Barter tests when buying or selling goods.',
        requirements: { special: { charisma: 8 } }
    },
    {
        id: 'jury-rigging',
        name: 'Jury Rigging',
        ranks: 1,
        description: 'Temporarily repair an item without spending components.',
        requirements: {}
    },
    {
        id: 'lead-belly',
        name: 'Lead Belly',
        ranks: 2,
        description: 'Reduce or eliminate radiation from consuming irradiated food and drink.',
        requirements: { special: { endurance: 6 }, level: 1, levelIncrease: 5 }
    },
    {
        id: 'light-step',
        name: 'Light Step',
        ranks: 1,
        description: 'Ignore complications on Agility tests and improve your ability to avoid traps.',
        requirements: {}
    },
    {
        id: 'master-thief',
        name: 'Master Thief',
        ranks: 1,
        description: 'Make it harder for others to detect your lockpicking and pickpocketing.',
        requirements: { special: { perception: 8, agility: 9 } }
    },
    {
        id: 'medic',
        name: 'Medic',
        ranks: 1,
        description: 'Reroll a die when using First Aid to treat an injury.',
        requirements: { special: { intelligence: 8 } }
    },
    {
        id: 'meltdown',
        name: 'Meltdown',
        ranks: 1,
        description: 'Enemies killed with energy weapons can explode and damage nearby creatures.',
        requirements: { special: { perception: 10 } }
    },
    {
        id: 'mister-sandman',
        name: 'Mister Sandman',
        ranks: 1,
        description: 'Increase damage dealt by sneak attacks using silenced weapons.',
        requirements: { special: { agility: 9 } }
    },
    {
        id: 'moving-target',
        name: 'Moving Target',
        ranks: 1,
        description: 'Gain additional Defense when taking the Sprint action.',
        requirements: { special: { agility: 6 } }
    },
    {
        id: 'mysterious-stranger',
        name: 'Mysterious Stranger',
        ranks: 1,
        description: 'Spend a Luck point for a chance that a mysterious ally intervenes in combat.',
        requirements: { special: { luck: 7 } }
    },
    {
        id: 'night-person',
        name: 'Night Person',
        ranks: 1,
        description: 'Reduce difficulty increases caused by darkness.',
        requirements: { special: { perception: 7 } }
    },
    {
        id: 'ninja',
        name: 'Ninja',
        ranks: 1,
        description: 'Increase damage dealt by sneak attacks with melee or unarmed attacks.',
        requirements: { special: { agility: 8 } }
    },
    {
        id: 'nuclear-physicist',
        name: 'Nuclear Physicist',
        ranks: 1,
        description: 'Improve radiation damage and gain additional fusion core charges.',
        requirements: { special: { intelligence: 9 } }
    },
    {
        id: 'pain-train',
        name: 'Pain Train',
        ranks: 2,
        description: 'Charge into enemies while wearing Power Armor or as a Super Mutant.',
        requirements: {
            special: { strength: 9, perception: 7 },
            allowedOrigins: ['super-mutant'],
            specialOriginAlternative: true,
            level: 1,
            levelIncrease: 5
        }
    },
    {
        id: 'paralyzing-palm',
        name: 'Paralyzing Palm',
        ranks: 1,
        description: 'Your targeted unarmed attacks gain the Stun damage effect.',
        requirements: { special: { strength: 8 } }
    },
    {
        id: 'party-boy-girl',
        name: 'Party Boy/Girl',
        ranks: 1,
        description: 'Avoid alcohol addiction and regain HP when drinking alcoholic beverages.',
        requirements: { special: { endurance: 6, charisma: 7 } }
    },
    {
        id: 'pathfinder',
        name: 'Pathfinder',
        ranks: 1,
        description: 'Successful Survival tests can reduce wilderness travel time.',
        requirements: { special: { perception: 6, endurance: 6 } }
    },
    {
        id: 'pharma-farma',
        name: 'Pharma Farma',
        ranks: 1,
        description: 'Find an additional medicine or chem item when scavenging.',
        requirements: { special: { luck: 6 } }
    },
    {
        id: 'pickpocket',
        name: 'Pickpocket',
        ranks: 3,
        description: 'Gain progressively stronger benefits when stealing from or planting items on others.',
        requirements: { special: { perception: 8, agility: 8 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'piercing-strike',
        name: 'Piercing Strike',
        ranks: 1,
        description: 'Improve the Piercing effect of unarmed and bladed melee attacks.',
        requirements: { special: { strength: 7 } }
    },
    {
        id: 'pyromaniac',
        name: 'Pyromaniac',
        ranks: 3,
        description: 'Increase damage dealt using fire-based weapons.',
        requirements: { special: { endurance: 6 }, level: 2, levelIncrease: 4 }
    },
    {
        id: 'quick-draw',
        name: 'Quick Draw',
        ranks: 1,
        description: 'Draw one weapon or item each turn without spending a minor action.',
        requirements: { special: { agility: 6 } }
    },
    {
        id: 'quick-hands',
        name: 'Quick Hands',
        ranks: 1,
        description: 'Spend AP to increase your firearm’s Fire Rate for an attack.',
        requirements: { special: { agility: 8 } }
    },
    {
        id: 'rad-resistance',
        name: 'Rad Resistance',
        ranks: 2,
        description: 'Increase radiation Damage Resistance.',
        requirements: { special: { endurance: 8 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'refractor',
        name: 'Refractor',
        ranks: 2,
        description: 'Increase energy Damage Resistance.',
        requirements: { special: { perception: 6, agility: 7 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'ricochet',
        name: 'Ricochet',
        ranks: 1,
        description: 'Spend a Luck point to redirect an enemy ranged attack when it rolls a complication.',
        requirements: { special: { luck: 10 }, level: 5 }
    },
    {
        id: 'rifleman',
        name: 'Rifleman',
        ranks: 2,
        description: 'Improve damage with qualifying two-handed ranged weapons.',
        requirements: { special: { agility: 7 }, level: 2, levelIncrease: 4 }
    },
    {
        id: 'robotics-expert',
        name: 'Robotics Expert',
        ranks: 3,
        description: 'Unlock robot modifications and improve your ability to repair robots.',
        requirements: { special: { intelligence: 8 }, level: 2 }
    },
    {
        id: 'scoundrel',
        name: 'Scoundrel',
        ranks: 1,
        description: 'Ignore the first complication on a Speech test to convince someone of a lie.',
        requirements: { special: { charisma: 7 } }
    },
    {
        id: 'scrounger',
        name: 'Scrounger',
        ranks: 3,
        description: 'Find additional ammunition when scavenging.',
        requirements: { special: { luck: 6 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'shotgun-surgeon',
        name: 'Shotgun Surgeon',
        ranks: 1,
        description: 'Improve the Piercing effect of ranged attacks made with shotguns.',
        requirements: { special: { strength: 5, agility: 7 } }
    },
    {
        id: 'size-matters',
        name: 'Size Matters',
        ranks: 1,
        description: 'Increase damage dealt with heavy weapons.',
        requirements: { special: { endurance: 7, agility: 6 } }
    },
    {
        id: 'slayer',
        name: 'Slayer',
        ranks: 1,
        description: 'Spend a Luck point to inflict a critical hit with a melee or unarmed attack.',
        requirements: { special: { strength: 8 } }
    },
    {
        id: 'smooth-talker',
        name: 'Smooth Talker',
        ranks: 1,
        description: 'Reroll a die on opposed Barter or Speech tests.',
        requirements: { special: { charisma: 6 } }
    },
    {
        id: 'snakeater',
        name: 'Snakeater',
        ranks: 1,
        description: 'Increase your poison Damage Resistance.',
        requirements: { special: { endurance: 7 } }
    },
    {
        id: 'sniper',
        name: 'Sniper',
        ranks: 1,
        description: 'Aim with a suitable two-handed weapon and target a hit location without extra difficulty.',
        requirements: { special: { perception: 8, agility: 6 } }
    },
    {
        id: 'solar-powered',
        name: 'Solar Powered',
        ranks: 1,
        description: 'Heal radiation damage by spending time in direct sunlight.',
        requirements: { special: { endurance: 7 } }
    },
    {
        id: 'steady-aim',
        name: 'Steady Aim',
        ranks: 1,
        description: 'Reroll dice on attacks after taking the Aim action.',
        requirements: { special: { strength: 8, agility: 7 } }
    },
    {
        id: 'strong-back',
        name: 'Strong Back',
        ranks: 3,
        description: 'Increase your maximum carry weight.',
        requirements: { special: { strength: 5 }, level: 1, levelIncrease: 4 }
    },
    {
        id: 'toughness',
        name: 'Toughness',
        ranks: 3,
        description: 'Increase physical Damage Resistance.',
        requirements: { special: { endurance: 6, luck: 6 }, level: 1, levelIncrease: 4 }
    }
];

export const perks = Object.fromEntries(
    perkList.map(perk => [perk.id, perk])
);

export const perkOrder = perkList.map(perk => perk.id);

export default perks;