const races = [
  {
    id: 'human',
    name: '人类 (Human)',
    speed: 30,
    imageUrl: 'https://placehold.co/600x400?text=Human',
    desc: '人类是多才多艺的创造者，他们能适应任何环境。虽然寿命不长，但他们的野心和动力无人能及。',
    traits: [
      {
        name: '属性值提升 (Ability Score Increase)',
        description: '你的所有属性值各增加 1 点。'
      },
      {
        name: '语言 (Languages)',
        description: '你会说、读、写通用语和另一门你选择的语言。人类通常学习与其有接触的其他种族的语言，包括一些只有极少数人知道的方言。他们喜欢用其他语言中的借词来点缀自己的言谈：兽人的诅咒、精灵的音乐性表达、矮人的军事短语等。'
      }
    ],
    subraces: [] // Human standard has no subraces in SRD, Variant is optional rule
  },
  {
    id: 'elf',
    name: '精灵 (Elf)',
    speed: 30,
    imageUrl: 'https://placehold.co/600x400?text=Elf',
    desc: '精灵是优雅而长寿的魔法生物，生活在空灵的森林或闪耀的尖塔中。他们敏捷、睿智，对魔法和艺术有着天生的亲和力。',
    traits: [
      {
        name: '属性值提升 (Ability Score Increase)',
        description: '你的敏捷属性增加 2 点。'
      },
      {
        name: '黑暗视觉 (Darkvision)',
        description: '习惯了在晨曦森林和夜空下生活，你在黑暗和微光光照下有着良好的视力。在微光光照下，你身边 60 尺内的区域对你而言视为明亮光照；在黑暗中，该区域视为微光光照。你在黑暗中无法分辨颜色，只能看到灰度图像。'
      },
      {
        name: '敏锐感官 (Keen Senses)',
        description: '你熟练于察觉技能。'
      },
      {
        name: '精类血统 (Fey Ancestry)',
        description: '你在对抗魅惑的豁免检定中具有优势，且魔法无法让你陷入睡眠。'
      },
      {
        name: '恍惚 (Trance)',
        description: '精灵不需要睡眠。取而代之的是，他们每天会进行深度的冥想，保持半清醒状态 4 小时。（通用语称之为“恍惚”。）冥想时，你会做梦，其实那是心智练习，这些梦境实际上是经过多年练习的反射动作。这样休息后，你获得的益处相当于人类睡眠 8 小时。'
      },
      {
        name: '语言 (Languages)',
        description: '你会说、读、写通用语和精灵语。精灵语流利而富有韵律，有着微妙的语调和复杂的语法。精灵文学丰富多彩，他们的歌谣在其他种族中也广为流传。许多吟游诗人都会学习精灵语，以便在他们的曲目中加入精灵的民谣。'
      }
    ],
    subraces: [
      {
        id: 'high_elf',
        name: '高等精灵 (High Elf)',
        traits: [
          { name: '属性值提升', description: '你的智力属性增加 1 点。' },
          { name: '精灵武器训练', description: '你熟练于长剑、短剑、短弓和长弓。' },
          { name: '戏法', description: '你可以从法师法术列表中选择一个戏法。智力是你的施法关键属性。' },
          { name: '额外语言', description: '你可以额外掌握一门你选择的语言。' }
        ]
      },
      {
        id: 'wood_elf',
        name: '木精灵 (Wood Elf)',
        traits: [
          { name: '属性值提升', description: '你的感知属性增加 1 点。' },
          { name: '精灵武器训练', description: '你熟练于长剑、短剑、短弓和长弓。' },
          { name: '轻盈步伐', description: '你的基础步行速度增加到 35 尺。' },
          { name: '野性面具', description: '当你在自然现象（如树叶飘落、大雨、降雪、雾气）造成的轻度遮蔽中时，你可以尝试隐匿。' }
        ]
      }
    ]
  },
  {
    id: 'dwarf',
    name: '矮人 (Dwarf)',
    speed: 25,
    imageUrl: 'https://placehold.co/600x400?text=Dwarf',
    desc: '矮人是坚韧的战士和工匠，从岩石和金属中锻造。他们个头不高但体格强壮，对毒素有抗性，且在黑暗中视物如白昼。',
    traits: [
      {
        name: '属性值提升 (Ability Score Increase)',
        description: '你的体质属性增加 2 点。'
      },
      {
        name: '黑暗视觉 (Darkvision)',
        description: '习惯了地下生活，你在黑暗和微光光照下有着良好的视力。在微光光照下，你身边 60 尺内的区域对你而言视为明亮光照；在黑暗中，该区域视为微光光照。你在黑暗中无法分辨颜色，只能看到灰度图像。'
      },
      {
        name: '矮人韧性 (Dwarven Resilience)',
        description: '你对毒素伤害有抗性，且在对抗毒素的豁免检定中具有优势。'
      },
      {
        name: '矮人战斗训练 (Dwarven Combat Training)',
        description: '你熟练于战斧、手斧、轻锤和战锤。'
      },
      {
        name: '工具熟练 (Tool Proficiency)',
        description: '你获得一项工匠工具的熟练项：铁匠工具、酿酒工具或石匠工具。'
      },
      {
        name: '石匠本能 (Stonecunning)',
        description: '每当你进行一项关于石造建筑起源的历史技能检定时，你视为具有双倍的熟练加值，而无需考虑你是否熟练于历史技能。'
      },
      {
        name: '语言 (Languages)',
        description: '你会说、读、写通用语和矮人语。矮人语充满了硬辅音和喉音，这种特点也渗透到了他们说的其他语言中。'
      }
    ],
    subraces: [
      {
        id: 'hill_dwarf',
        name: '丘陵矮人 (Hill Dwarf)',
        traits: [
          { name: '属性值提升', description: '你的感知属性增加 1 点。' },
          { name: '矮人坚韧', description: '你的生命值上限增加 1 点，且每次升级时都会再增加 1 点。' }
        ]
      },
      {
        id: 'mountain_dwarf',
        name: '山地矮人 (Mountain Dwarf)', // SRD includes this but notes it's strong
        traits: [
          { name: '属性值提升', description: '你的力量属性增加 2 点。' },
          { name: '矮人护甲训练', description: '你熟练于轻甲和中甲。' }
        ]
      }
    ]
  },
  {
    id: 'halfling',
    name: '半身人 (Halfling)',
    speed: 25,
    imageUrl: 'https://placehold.co/600x400?text=Halfling',
    desc: '半身人是安逸而乐观的种族，喜欢美食和舒适的家。虽然体型娇小，但他们拥有惊人的幸运和勇气，往往能化险为夷。',
    traits: [
      {
        name: '属性值提升 (Ability Score Increase)',
        description: '你的敏捷属性增加 2 点。'
      },
      {
        name: '幸运 (Lucky)',
        description: '当你进行攻击检定、属性检定或豁免检定掷出 1 时，你可以重掷该骰子，但必须使用新结果。'
      },
      {
        name: '勇敢 (Brave)',
        description: '你在对抗恐慌的豁免检定中具有优势。'
      },
      {
        name: '半身人灵巧 (Halfling Nimbleness)',
        description: '你可以穿越任何体型比你大的生物所在的空间。'
      },
      {
        name: '语言 (Languages)',
        description: '你会说、读、写通用语和半身人语。半身人语并不是秘密语言，但半身人不喜欢跟外人分享它。他们很少书写，所以他们的口头传统非常丰富。'
      }
    ],
    subraces: [
      {
        id: 'lightfoot',
        name: '轻足半身人 (Lightfoot Halfling)',
        traits: [
          { name: '属性值提升', description: '你的魅力属性增加 1 点。' },
          { name: '天生潜行', description: '当你被体型至少比你大一级的生物遮挡时，你可以尝试隐匿。' }
        ]
      },
      {
        id: 'stout',
        name: '强心半身人 (Stout Halfling)',
        traits: [
          { name: '属性值提升', description: '你的体质属性增加 1 点。' },
          { name: '强心韧性', description: '你对毒素伤害有抗性，且在对抗毒素的豁免检定中具有优势。' }
        ]
      }
    ]
  }
];

export default races;
