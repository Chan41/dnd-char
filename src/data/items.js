export const armor = [
  { id: 'none', name: '无护甲 (No Armor)', type: 'none', ac: 10, stealth: false, cost: '0 gp', weight: '0 lb' },
  { id: 'leather', name: '皮甲 (Leather)', type: 'light', ac: 11, stealth: false, cost: '10 gp', weight: '10 lb' },
  { id: 'studded_leather', name: '镶钉皮甲 (Studded Leather)', type: 'light', ac: 12, stealth: false, cost: '45 gp', weight: '13 lb' },
  { id: 'chain_shirt', name: '链甲衫 (Chain Shirt)', type: 'medium', ac: 13, stealth: false, cost: '50 gp', weight: '20 lb' },
  { id: 'breastplate', name: '胸甲 (Breastplate)', type: 'medium', ac: 14, stealth: false, cost: '400 gp', weight: '20 lb' },
  { id: 'half_plate', name: '半板甲 (Half Plate)', type: 'medium', ac: 15, stealth: true, cost: '750 gp', weight: '40 lb' },
  { id: 'ring_mail', name: '环甲 (Ring Mail)', type: 'heavy', ac: 14, stealth: true, cost: '30 gp', weight: '40 lb' },
  { id: 'chain_mail', name: '链甲 (Chain Mail)', type: 'heavy', ac: 16, stealth: true, cost: '75 gp', weight: '55 lb' },
  { id: 'splint', name: '条板甲 (Splint)', type: 'heavy', ac: 17, stealth: true, cost: '200 gp', weight: '60 lb' },
  { id: 'plate', name: '板甲 (Plate)', type: 'heavy', ac: 18, stealth: true, cost: '1500 gp', weight: '65 lb' },
  { id: 'shield', name: '盾牌 (Shield)', type: 'shield', ac: 2, stealth: false, cost: '10 gp', weight: '6 lb' }
];

export const weapons = [
  { id: 'dagger', name: '匕首 (Dagger)', damage: '1d4', damageType: 'piercing', properties: ['finesse', 'light', 'thrown (20/60)'], cost: '2 gp', weight: '1 lb' },
  { id: 'shortsword', name: '短剑 (Shortsword)', damage: '1d6', damageType: 'piercing', properties: ['finesse', 'light'], cost: '10 gp', weight: '2 lb' },
  { id: 'longsword', name: '长剑 (Longsword)', damage: '1d8', damageType: 'slashing', properties: ['versatile (1d10)'], cost: '15 gp', weight: '3 lb' },
  { id: 'greatsword', name: '巨剑 (Greatsword)', damage: '2d6', damageType: 'slashing', properties: ['heavy', 'two-handed'], cost: '50 gp', weight: '6 lb' },
  { id: 'greataxe', name: '巨斧 (Greataxe)', damage: '1d12', damageType: 'slashing', properties: ['heavy', 'two-handed'], cost: '30 gp', weight: '7 lb' },
  { id: 'handaxe', name: '手斧 (Handaxe)', damage: '1d6', damageType: 'slashing', properties: ['light', 'thrown (20/60)'], cost: '5 gp', weight: '2 lb' },
  { id: 'mace', name: '钉头锤 (Mace)', damage: '1d6', damageType: 'bludgeoning', properties: [], cost: '5 gp', weight: '4 lb' },
  { id: 'quarterstaff', name: '法杖 (Quarterstaff)', damage: '1d6', damageType: 'bludgeoning', properties: ['versatile (1d8)'], cost: '2 sp', weight: '4 lb' },
  { id: 'shortbow', name: '短弓 (Shortbow)', damage: '1d6', damageType: 'piercing', properties: ['ammunition (80/320)', 'two-handed'], cost: '25 gp', weight: '2 lb' },
  { id: 'longbow', name: '长弓 (Longbow)', damage: '1d8', damageType: 'piercing', properties: ['ammunition (150/600)', 'heavy', 'two-handed'], cost: '50 gp', weight: '2 lb' },
  { id: 'light_crossbow', name: '轻弩 (Light Crossbow)', damage: '1d8', damageType: 'piercing', properties: ['ammunition (80/320)', 'loading', 'two-handed'], cost: '25 gp', weight: '5 lb' },
  { id: 'rapier', name: '刺剑 (Rapier)', damage: '1d8', damageType: 'piercing', properties: ['finesse'], cost: '25 gp', weight: '2 lb' },
  { id: 'scimitar', name: '弯刀 (Scimitar)', damage: '1d6', damageType: 'slashing', properties: ['finesse', 'light'], cost: '25 gp', weight: '3 lb' },
  { id: 'unarmed', name: '徒手打击 (Unarmed Strike)', damage: '1', damageType: 'bludgeoning', properties: [], cost: '-', weight: '-' }
];

export const adventuringGear = [
  { id: 'backpack', name: '背包 (Backpack)', cost: '2 gp', weight: '5 lb' },
  { id: 'bedroll', name: '睡袋 (Bedroll)', cost: '1 gp', weight: '7 lb' },
  { id: 'rations', name: '口粮 (Rations, 1 day)', cost: '5 sp', weight: '2 lb' },
  { id: 'torch', name: '火把 (Torch)', cost: '1 cp', weight: '1 lb' },
  { id: 'rope_hempen', name: '麻绳 (Rope, hempen, 50 feet)', cost: '1 gp', weight: '10 lb' },
  { id: 'tinderbox', name: '引火箱 (Tinderbox)', cost: '5 sp', weight: '1 lb' },
  { id: 'waterskin', name: '水袋 (Waterskin)', cost: '2 sp', weight: '5 lb (full)' },
  { id: 'thieves_tools', name: '盗贼工具 (Thieves\' Tools)', cost: '25 gp', weight: '1 lb' },
  { id: 'holy_symbol', name: '圣徽 (Holy Symbol)', cost: '5 gp', weight: '1 lb' },
  { id: 'component_pouch', name: '施法材料包 (Component Pouch)', cost: '25 gp', weight: '2 lb' },
  { id: 'spellbook', name: '法术书 (Spellbook)', cost: '50 gp', weight: '3 lb' }
];

export default { armor, weapons, adventuringGear };
