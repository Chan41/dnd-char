const classes = [
  {
    id: 'fighter',
    name: '战士 (Fighter)',
    hitDie: 10,
    desc: '精通所有战斗方式的专家。无论是挥舞巨斧冲锋陷阵，还是弯弓搭箭百步穿杨，战士都是战场上最可靠的勇者。',
    playstyle: '如果你喜欢近身肉搏、作为团队的前排坦克或享受武器打击感，战士是你的首选。',
    imageUrl: 'https://placehold.co/600x400?text=Fighter',
    savingThrows: ['str', 'con'],
    proficiencies: {
      armor: ['light', 'medium', 'heavy', 'shields'],
      weapons: ['simple', 'martial'],
      skills: {
        choose: 2,
        options: ['acrobatics', 'animal_handling', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival']
      }
    },
    equipment: ['chain_mail', 'longsword', 'shield'],
    features: [
      {
        name: '战斗风格 (Fighting Style)',
        description: '你精通某种特定的战斗方式作为你的专长。你可以选择：箭术、防御、对决或巨武器战斗等。'
      },
      {
        name: '复苏风气 (Second Wind)',
        description: '你拥有有限的耐力泉源，可以利用它在这个泉源中保护自己。在你的回合，你可以用一个附赠动作恢复等于 1d10 + 你的战士等级的生命值。一旦你使用了这个特性，你必须完成一次短休或长休后才能再次使用它。'
      }
    ]
  },
  {
    id: 'wizard',
    name: '法师 (Wizard)',
    hitDie: 6,
    desc: '操纵宇宙构造的学者施法者。他们通过刻苦研习奥术知识，掌握了改变现实、召唤火焰或扭曲时间的强大力量。',
    playstyle: '如果你喜欢研究魔法机制、掌控战场局势、或用火球术解决一切问题，法师是你的首选。',
    imageUrl: 'https://placehold.co/600x400?text=Wizard',
    savingThrows: ['int', 'wis'],
    proficiencies: {
      armor: [],
      weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'light_crossbow'],
      skills: {
        choose: 2,
        options: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion']
      }
    },
    equipment: ['quarterstaff', 'component_pouch', 'spellbook'],
    features: [
      {
        name: '施法 (Spellcasting)',
        description: '作为一名奥术魔法的使用者，你拥有一本法术书，其中记载了你所知晓的法术。'
      },
      {
        name: '奥术回想 (Arcane Recovery)',
        description: '你学会了通过研读魔法书来恢复部分魔法能量。每天一次，当你完成短休时，你可以选择消耗的法术位并恢复它们。恢复的法术位总环阶不得超过你法师等级的一半（向上取整），且不能是 6 环或更高环阶的法术位。'
      }
    ]
  },
  {
    id: 'rogue',
    name: '游荡者 (Rogue)',
    hitDie: 8,
    desc: '依靠技巧、潜行和弱点利用来获胜的恶棍。他们是开锁专家、陷阱大师，也是从阴影中发动致命一击的刺客。',
    playstyle: '如果你喜欢潜行、寻找陷阱、开锁以及在战斗中造成爆发伤害，游荡者是你的首选。',
    imageUrl: 'https://placehold.co/600x400?text=Rogue',
    savingThrows: ['dex', 'int'],
    proficiencies: {
      armor: ['light'],
      weapons: ['simple', 'hand_crossbow', 'longsword', 'rapier', 'shortsword'],
      skills: {
        choose: 4,
        options: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight_of_hand', 'stealth']
      }
    },
    equipment: ['leather', 'dagger', 'dagger', 'thieves_tools'],
    features: [
      {
        name: '专精 (Expertise)',
        description: '选择两个你的技能熟练项，或一个你的技能熟练项以及盗贼工具熟练项。你进行这些熟练项的属性检定时，熟练加值翻倍。'
      },
      {
        name: '偷袭 (Sneak Attack)',
        description: '每回合一次，如果你对攻击目标有优势，或者目标 5 尺内有你的盟友（且该盟友未处于失能状态）且你对该目标没有劣势，且你使用一把灵巧武器或远程武器攻击命中该目标时，你可以造成额外的 1d6 伤害。'
      },
      {
        name: '盗贼黑话 (Thieves\' Cant)',
        description: '在一句看似普通的对话中，隐藏只有你和其他游荡者能听懂的秘密信息。传递这样的信息所需的时间是说清同等意思普通与其所需时间的四倍。'
      }
    ]
  },
  {
    id: 'cleric',
    name: '牧师 (Cleric)',
    hitDie: 8,
    desc: '为侍奉神祇而挥舞神圣魔法的祭司。他们能治愈盟友的伤痛，也能引导神圣之火惩戒邪恶的不死生物。',
    playstyle: '如果你喜欢治疗盟友、驱散亡灵、以及作为团队的精神和生存支柱，牧师是你的首选。',
    imageUrl: 'https://placehold.co/600x400?text=Cleric',
    savingThrows: ['wis', 'cha'],
    proficiencies: {
      armor: ['light', 'medium', 'shields'],
      weapons: ['simple'],
      skills: {
        choose: 2,
        options: ['history', 'insight', 'medicine', 'persuasion', 'religion']
      }
    },
    equipment: ['mace', 'scale_mail', 'shield', 'holy_symbol'],
    features: [
      {
        name: '施法 (Spellcasting)',
        description: '作为神力的导管，你可以施展牧师法术。'
      },
      {
        name: '神圣领域 (Divine Domain)',
        description: '你选择一个与你的神祇相关的神圣领域（如生命、光明、战争等）。你的选择会赋予你领域法术和其他特性。'
      }
    ]
  }
];

export default classes;
