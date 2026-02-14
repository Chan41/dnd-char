// D&D 5e Localization Data
// Extracted from FVTT Community Localization (fvtt-import.json)

export const ATTRIBUTES = {
  str: "力量",
  dex: "敏捷",
  con: "体质",
  int: "智力",
  wis: "感知",
  cha: "魅力"
};

export const ATTRIBUTE_ABBR = {
  str: "力量",
  dex: "敏捷",
  con: "体质",
  int: "智力",
  wis: "感知",
  cha: "魅力"
};

export const SKILLS = {
  acrobatics: { name: "特技", ability: "dex" },
  animal_handling: { name: "驯兽", ability: "wis" },
  arcana: { name: "奥秘", ability: "int" },
  athletics: { name: "运动", ability: "str" },
  deception: { name: "欺瞒", ability: "cha" },
  history: { name: "历史", ability: "int" },
  insight: { name: "洞悉", ability: "wis" },
  intimidation: { name: "威吓", ability: "cha" },
  investigation: { name: "调查", ability: "int" },
  medicine: { name: "医药", ability: "wis" },
  nature: { name: "自然", ability: "int" },
  perception: { name: "察觉", ability: "wis" },
  performance: { name: "表演", ability: "cha" },
  persuasion: { name: "游说", ability: "cha" },
  religion: { name: "宗教", ability: "int" },
  sleight_of_hand: { name: "巧手", ability: "dex" },
  stealth: { name: "隐匿", ability: "dex" },
  survival: { name: "求生", ability: "wis" }
};

export const DAMAGE_TYPES = {
  acid: "强酸",
  bludgeoning: "钝击",
  cold: "寒冷",
  fire: "火焰",
  force: "力场",
  lightning: "闪电",
  necrotic: "暗蚀",
  piercing: "穿刺",
  poison: "毒素",
  psychic: "心灵",
  radiant: "光耀",
  slashing: "挥砍",
  thunder: "雷鸣"
};

export const CONDITIONS = {
  blinded: "目盲",
  charmed: "魅惑",
  deafened: "耳聋",
  frightened: "恐慌",
  grappled: "受擒",
  incapacitated: "失能",
  invisible: "隐形",
  paralyzed: "麻痹",
  petrified: "石化",
  poisoned: "中毒",
  prone: "倒地",
  restrained: "束缚",
  stunned: "震慑",
  unconscious: "昏迷",
  exhaustion: "力竭"
};

export const ALIGNMENTS = {
  lg: "守序善良",
  ng: "中立善良",
  cg: "混乱善良",
  ln: "守序中立",
  tn: "绝对中立",
  cn: "混乱中立",
  le: "守序邪恶",
  ne: "中立邪恶",
  ce: "混乱邪恶"
};

export const SIZES = {
  tiny: "微型",
  small: "小型",
  medium: "中型",
  large: "大型",
  huge: "巨型",
  gargantuan: "超巨型"
};

export default {
  ATTRIBUTES,
  SKILLS,
  DAMAGE_TYPES,
  CONDITIONS,
  ALIGNMENTS,
  SIZES
};
