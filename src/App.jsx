import { useState, useMemo, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { 
  calculateModifier, 
  formatModifier, 
  calculateAC, 
  calculateHP, 
  calculateInitiative, 
  calculatePassivePerception, 
  getProficiencyBonus 
} from './characterUtils';
import RACES from './data/races';
import CLASSES from './data/classes';
import ITEMS, { armor as ARMOR_OPTIONS, weapons as WEAPON_OPTIONS } from './data/items';
import CombatPanel from './components/CombatPanel';
import BioPanel from './components/BioPanel';
import { SKILLS as LOCALIZED_SKILLS, ATTRIBUTES as LOCALIZED_ATTRIBUTES } from './data/localization';

const ATTRIBUTES = [
  { id: 'str', label: `${LOCALIZED_ATTRIBUTES.str} (Strength)` },
  { id: 'dex', label: `${LOCALIZED_ATTRIBUTES.dex} (Dexterity)` },
  { id: 'con', label: `${LOCALIZED_ATTRIBUTES.con} (Constitution)` },
  { id: 'int', label: `${LOCALIZED_ATTRIBUTES.int} (Intelligence)` },
  { id: 'wis', label: `${LOCALIZED_ATTRIBUTES.wis} (Wisdom)` },
  { id: 'cha', label: `${LOCALIZED_ATTRIBUTES.cha} (Charisma)` },
];

const SKILL_DESCRIPTIONS = {
  acrobatics: '用于在湿滑地面保持平衡、在钢丝上行走、从被束缚中脱身等。',
  animal_handling: '用于安抚家养动物、控制坐骑、或推测动物意图。',
  arcana: '用于回忆关于法术、魔法物品、异界生物、魔法符号的知识。',
  athletics: '用于攀爬、跳跃、游泳、破门而入或抓取物体。',
  deception: '用于隐瞒真相、进行伪装、或是用言语误导他人。',
  history: '用于回忆关于历史事件、传说、古代王国、过去争端的知识。',
  insight: '用于判断他人的真实意图、识破谎言或预测下一步行动。',
  intimidation: '用于通过言语威胁或肢体动作迫使他人服从。',
  investigation: '用于寻找线索、演绎推理、或是从碎片信息中还原真相。',
  medicine: '用于稳定伤员伤势、诊断疾病或判断死因。',
  nature: '用于回忆关于地形、动植物、天气或自然循环的知识。',
  perception: '用于发现隐藏的生物、聆听微弱的声音或注意到细节。',
  performance: '用于通过音乐、舞蹈、讲故事或演戏来取悦观众。',
  persuasion: '用于通过得体的言辞、合乎逻辑的论点或恳求来影响他人。',
  religion: '用于回忆关于神祇、仪式、圣徽、教义或神秘组织的知识。',
  sleight_of_hand: '用于扒窃、隐藏物体、通过手法戏法欺骗视觉。',
  stealth: '用于避开他人视线、悄无声息地移动或躲藏。',
  survival: '用于追踪痕迹、狩猎野味、寻找水源或避开自然危害。'
};

const ALL_SKILLS = Object.keys(LOCALIZED_SKILLS).map(id => ({
  id,
  name: `${LOCALIZED_SKILLS[id].name} (${id.charAt(0).toUpperCase() + id.slice(1).replace(/_/g, ' ')})`,
  ability: LOCALIZED_SKILLS[id].ability,
  desc: SKILL_DESCRIPTIONS[id] || ''
}));

const initialCharacterSheet = {
  info: {
    name: '',
    level: 1,
    race: null,
    class: null,
    background: '',
    alignment: '',
    xp: 0
  },
  attributes: {
    str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10
  },
  vitals: {
    hp: { current: 0, max: 0 },
    ac: 10,
    speed: 30,
    initiative: 0,
    hitDice: ''
  },
  skills: {}, 
  inventory: [],
  wallet: 0,
  text: {
    backgroundStory: '',
    personality: '',
    traits: ''
  },
  creation: {
    bonusStats: {
      plus2: null,
      plus1: null
    },
    selectedSkills: [],
    equipment: {
      armor: 'none',
      shield: false,
      weapons: []
    }
  }
};

function App() {
  const [step, setStep] = useState(1);
  const [viewingItem, setViewingItem] = useState(null); // For Modal (Class or Race)
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState('combat');
  const previewRef = useRef(null);
  
  const [characterSheet, setCharacterSheet] = useState(initialCharacterSheet);

  // Helper to maintain compatibility with existing render logic while transitioning
  const character = {
    name: characterSheet.info.name,
    race: characterSheet.info.race,
    class: characterSheet.info.class,
    stats: characterSheet.attributes,
    bonusStats: characterSheet.creation.bonusStats,
    selectedSkills: characterSheet.creation.selectedSkills,
    equipment: characterSheet.creation.equipment
  };

  // 计算最终属性（含自定义种族加成）
  const finalStats = useMemo(() => {
    const stats = { ...characterSheet.attributes };
    
    // Apply +2 bonus
    if (characterSheet.creation.bonusStats.plus2) {
      stats[characterSheet.creation.bonusStats.plus2] += 2;
    }
    
    // Apply +1 bonus
    if (characterSheet.creation.bonusStats.plus1) {
      stats[characterSheet.creation.bonusStats.plus1] += 1;
    }

    return stats;
  }, [characterSheet.attributes, characterSheet.creation.bonusStats]);

  const updateStat = (id, val) => {
    const newVal = parseInt(val) || 0;
    setCharacterSheet(prev => ({
      ...prev,
      attributes: { ...prev.attributes, [id]: newVal }
    }));
  };
  
  const handleBonusStatChange = (type, attrId) => {
     setCharacterSheet(prev => ({
        ...prev,
        creation: {
           ...prev.creation,
           bonusStats: {
              ...prev.creation.bonusStats,
              [type]: attrId
           }
        }
     }));
  };

  const handleSkillToggle = (skillId) => {
    setCharacterSheet(prev => {
      const isSelected = prev.creation.selectedSkills.includes(skillId);
      if (isSelected) {
        return { 
          ...prev, 
          creation: {
            ...prev.creation,
            selectedSkills: prev.creation.selectedSkills.filter(id => id !== skillId)
          }
        };
      } else {
        const currentClass = CLASSES.find(c => c.id === prev.info.class);
        const limit = currentClass?.proficiencies?.skills?.choose || 2;
        if (prev.creation.selectedSkills.length < limit) {
          return { 
            ...prev, 
            creation: {
              ...prev.creation,
              selectedSkills: [...prev.creation.selectedSkills, skillId]
            }
          };
        }
        return prev;
      }
    });
  };

  const calculateSkillModifier = (skillId) => {
    const skill = ALL_SKILLS.find(s => s.id === skillId);
    if (!skill) return 0;
    
    const attrScore = finalStats[skill.ability];
    let mod = calculateModifier(attrScore);
    
    if (characterSheet.creation.selectedSkills.includes(skillId)) {
      mod += 2; // Proficiency Bonus
    }
    
    return formatModifier(mod);
  };

  const handleExportPDF = async () => {
    if (!previewRef.current) {
      alert("无法找到预览区域，请刷新页面重试。");
      return;
    }
    
    try {
      setIsExporting(true);
      console.log("开始生成 PDF...");
      
      // Short delay to ensure UI is stable
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // We use html2canvas to capture the element
      const canvas = await html2canvas(previewRef.current, {
        scale: 2, // Higher scale for better quality
        useCORS: true, // For images
        logging: true,
        backgroundColor: '#f3e5ab', // Match parchment background
        allowTaint: false
      });

      console.log("Canvas generated:", canvas.width, "x", canvas.height);
      
      if (canvas.width === 0 || canvas.height === 0) {
        throw new Error("生成的画布尺寸为 0，请检查预览区域是否可见。");
      }
      
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10; // Top margin

      pdf.addImage(imgData, 'JPEG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`${character.name || 'Character'}_Sheet.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert(`导出 PDF 失败: ${error.message}\n请尝试刷新页面或检查网络连接。`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleItemPreview = (item, type) => {
    setViewingItem({ ...item, type });
  };

  const confirmSelection = () => {
    if (viewingItem) {
      if (viewingItem.type === 'class') {
        setCharacterSheet(prev => ({ ...prev, info: { ...prev.info, class: viewingItem.id } }));
        setStep(2);
      } else if (viewingItem.type === 'race') {
        setCharacterSheet(prev => ({ ...prev, info: { ...prev.info, race: viewingItem.id } }));
        setStep(3);
      }
      setViewingItem(null);
    }
  };

  const currentClass = CLASSES.find(c => c.id === character.class);
  const currentRace = RACES.find(r => r.id === character.race);
  
  // Combat Stats Calculations
  const dexMod = calculateModifier(finalStats.dex);
  const conMod = calculateModifier(finalStats.con);
  const wisMod = calculateModifier(finalStats.wis);
  const strMod = calculateModifier(finalStats.str);
  
  const armorData = ARMOR_OPTIONS.find(a => a.id === characterSheet.creation.equipment.armor) || ARMOR_OPTIONS[0];
  const armorClass = calculateAC(dexMod, characterSheet.creation.equipment, armorData, characterSheet.info.class, conMod, wisMod);
  
  const initiative = formatModifier(calculateInitiative(dexMod));
  const speed = currentRace?.speed || (viewingItem?.type === 'race' ? viewingItem.speed : 30) || 30;
  
  const maxHP = calculateHP(currentClass || viewingItem, conMod, characterSheet.info.level);
  const passivePerception = calculatePassivePerception(wisMod, characterSheet.creation.selectedSkills);
  const profBonusValue = getProficiencyBonus(characterSheet.info.level);

  return (
    <div className="min-h-screen bg-slate-950 text-amber-500 font-serif flex flex-col p-4 lg:p-8 relative">
      {/* Header */}
      <header className="mb-8 border-b-2 border-amber-600 pb-4 w-full text-center">
        <h1 className="text-4xl lg:text-5xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 drop-shadow-sm text-shadow-gold">
          D&D 5e 英雄实验室
        </h1>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto w-full flex-grow">
        
        {/* Left Column: Wizard / Actions */}
        <div className="w-full lg:w-1/2 flex flex-col">
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between mb-2 text-xs lg:text-sm text-slate-900 font-bold uppercase tracking-widest font-serif">
              {[
                { id: 1, label: '1. 职业' },
                { id: 2, label: '2. 种族' },
                { id: 3, label: '3. 属性' },
                { id: 4, label: '4. 技能' },
                { id: 5, label: '5. 初始装备' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setStep(item.id)}
                  className={`transition-colors hover:text-amber-600 ${step >= item.id ? "text-amber-800" : "text-slate-500"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="h-2 bg-slate-300 rounded-full border border-slate-400 overflow-hidden shadow-inner cursor-pointer" onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const width = rect.width;
              const clickPercent = x / width;
              const targetStep = Math.ceil(clickPercent * 5);
              setStep(Math.max(1, Math.min(5, targetStep)));
            }}>
              <div 
                className="h-full bg-gradient-to-r from-amber-700 to-amber-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                style={{ width: `${(step / 5) * 100}%` }}
              ></div>
            </div>
          </div>

          <main className="flex-grow bg-parchment text-slate-900 rounded-lg border-[6px] border-double border-slate-800 p-6 shadow-2xl relative overflow-hidden min-h-[500px]">
             {/* Paper Texture Overlay */}
             <div className="absolute inset-0 pointer-events-none opacity-10 mix-blend-multiply bg-slate-500"></div>

            {/* Step 1: Class Selection */}
            {step === 1 && (
              <div className="animate-fade-in space-y-4 relative z-10">
                <h2 className="text-3xl font-bold text-slate-900 mb-6 border-b-2 border-slate-800 pb-2 font-serif tracking-wide">选择职业</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {CLASSES.map(cls => (
                    <button
                      key={cls.id}
                      onClick={() => handleItemPreview(cls, 'class')}
                      className={`relative overflow-hidden group border-2 border-slate-400 bg-white hover:border-amber-600 rounded-sm shadow-sm transition-all text-left h-64`}
                    >
                      <img src={cls.imageUrl} alt={cls.name} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 flex flex-col justify-end">
                        <div className="text-xl font-bold text-amber-100 group-hover:text-amber-400 mb-1 font-serif text-shadow-gold">{cls.name}</div>
                        <p className="text-sm text-slate-300 italic font-light truncate font-serif">{cls.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Race Selection */}
            {step === 2 && (
              <div className="animate-fade-in space-y-4 relative z-10">
                <div className="flex justify-between items-center border-b-2 border-slate-800 pb-2 mb-6">
                   <button onClick={() => setStep(1)} className="text-xs text-slate-600 hover:text-amber-800 uppercase tracking-wide font-bold flex items-center gap-1 transition-colors">
                     <span className="text-lg">&larr;</span> 修改职业
                   </button>
                   <h2 className="text-3xl font-bold text-slate-900 font-serif tracking-wide">选择种族</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {RACES.map(race => (
                    <button
                      key={race.id}
                      onClick={() => handleItemPreview(race, 'race')}
                      className={`relative overflow-hidden group border-2 rounded-sm shadow-sm transition-all text-left h-64 ${character.race === race.id ? 'border-amber-600 ring-2 ring-amber-400' : 'border-slate-400 hover:border-amber-600'}`}
                    >
                      <img src={race.imageUrl} alt={race.name} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 flex flex-col justify-end">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xl font-bold text-amber-100 group-hover:text-amber-400 font-serif text-shadow-gold">{race.name}</span>
                        </div>
                        <p className="text-sm text-slate-300 italic font-light truncate font-serif">{race.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Attributes & Name */}
            {step === 3 && (
              <div className="animate-fade-in relative z-10">
                <div className="flex justify-between items-center border-b-2 border-slate-800 pb-2 mb-6">
                   <button onClick={() => setStep(2)} className="text-xs text-slate-600 hover:text-amber-800 uppercase tracking-wide font-bold flex items-center gap-1 transition-colors">
                     <span className="text-lg">&larr;</span> 修改种族
                   </button>
                   <h2 className="text-3xl font-bold text-slate-900 font-serif tracking-wide">属性配置</h2>
                </div>

                <div className="mb-6">
                  <label className="block text-sm text-slate-700 mb-1 uppercase tracking-wider font-bold">角色名称</label>
                  <input
                    type="text"
                    value={character.name}
                    onChange={(e) => setCharacterSheet(prev => ({ ...prev, info: { ...prev.info, name: e.target.value } }))}
                    className="w-full bg-white/50 border-b-2 border-slate-500 px-4 py-2 text-xl text-slate-900 font-serif focus:outline-none focus:border-amber-600 transition-colors placeholder-slate-400"
                    placeholder="请输入英雄之名..."
                  />
                </div>

                {/* Racial Bonus Selection */}
                <div className="mb-6 bg-amber-50/50 p-4 rounded border border-slate-300">
                  <h3 className="text-lg font-bold text-slate-900 mb-3 font-serif uppercase tracking-wide border-b border-slate-300 pb-1">种族属性加成</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">选择一项属性 +2</label>
                      <select
                        value={character.bonusStats.plus2 || ''}
                        onChange={(e) => handleBonusStatChange('plus2', e.target.value)}
                        className="w-full bg-white border border-slate-400 rounded px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-600"
                      >
                        <option value="">-- 选择属性 --</option>
                        {ATTRIBUTES.map(attr => (
                          <option 
                            key={attr.id} 
                            value={attr.id}
                            disabled={character.bonusStats.plus1 === attr.id}
                          >
                            {attr.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">选择另一项属性 +1</label>
                      <select
                        value={character.bonusStats.plus1 || ''}
                        onChange={(e) => handleBonusStatChange('plus1', e.target.value)}
                        className="w-full bg-white border border-slate-400 rounded px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-600"
                      >
                        <option value="">-- 选择属性 --</option>
                        {ATTRIBUTES.map(attr => (
                          <option 
                            key={attr.id} 
                            value={attr.id}
                            disabled={character.bonusStats.plus2 === attr.id}
                          >
                            {attr.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {ATTRIBUTES.map((attr) => {
                    const isRecommended = currentClass?.recommended?.includes(attr.id);
                    const finalValue = finalStats[attr.id];
                    const bonusVal = (character.bonusStats.plus2 === attr.id ? 2 : 0) + (character.bonusStats.plus1 === attr.id ? 1 : 0);

                    return (
                      <div key={attr.id} className="flex items-center justify-between bg-white/40 p-3 rounded border border-slate-300 hover:border-amber-600 transition-colors shadow-sm">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-lg font-serif">{attr.label}</span>
                            {isRecommended && (
                              <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded border border-amber-600 font-bold">推荐</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 font-serif flex items-center gap-2">
                             {bonusVal > 0 && <span className="text-green-700 font-bold">种族 +{bonusVal}</span>}
                             <span>修正值: <span className="text-slate-900 font-bold font-mono text-sm">{calculateModifier(finalValue)}</span></span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                           <button 
                             onClick={() => updateStat(attr.id, character.stats[attr.id] - 1)}
                             className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300 border border-slate-400 font-bold shadow-sm transition-colors"
                           >-</button>
                           <input
                            type="number"
                            value={character.stats[attr.id]}
                            onChange={(e) => updateStat(attr.id, e.target.value)}
                            className="w-12 bg-transparent text-center text-xl text-slate-900 font-mono focus:outline-none font-bold"
                          />
                          <button 
                             onClick={() => updateStat(attr.id, character.stats[attr.id] + 1)}
                             className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300 border border-slate-400 font-bold shadow-sm transition-colors"
                           >+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-8 flex justify-center">
                   <button 
                     onClick={() => setStep(4)}
                     className="bg-slate-800 hover:bg-slate-700 text-amber-100 font-bold py-3 px-12 rounded border-2 border-slate-900 shadow-lg transition-all transform hover:scale-105 active:scale-95 uppercase tracking-widest text-lg font-serif"
                   >
                     下一步：选择技能
                   </button>
                </div>
              </div>
            )}

            {/* Step 4: Skills Selection */}
            {step === 4 && (
              <div className="animate-fade-in relative z-10">
                {!currentClass ? (
                   <div className="flex flex-col items-center justify-center py-12 bg-white/20 rounded-lg border-2 border-dashed border-slate-400">
                      <p className="text-xl text-amber-800 font-bold mb-4 font-serif">尚未选择职业 (No Class Selected)</p>
                      <button 
                        onClick={() => setStep(1)} 
                        className="px-6 py-2 bg-slate-800 text-amber-100 rounded border-2 border-slate-600 hover:bg-slate-700 font-bold uppercase tracking-wide transition-all hover:scale-105"
                      >
                         返回选择职业 (Return to Class Selection)
                      </button>
                   </div>
                ) : (
                  <>
                    <div className="flex justify-between items-center border-b-2 border-slate-800 pb-2 mb-6">
                       <button onClick={() => setStep(3)} className="text-xs text-slate-600 hover:text-amber-800 uppercase tracking-wide font-bold flex items-center gap-1 transition-colors">
                         <span className="text-lg">&larr;</span> 修改属性
                       </button>
                       <h2 className="text-3xl font-bold text-slate-900 font-serif tracking-wide">选择技能</h2>
                    </div>

                    <div className="mb-4 flex items-center justify-between">
                       <div className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                         可选技能: <span className="text-amber-800 text-lg">{character.selectedSkills.length}</span> / {currentClass.proficiencies?.skills?.choose || 2}
                       </div>
                       <div className="text-xs text-slate-500 italic">
                         * 勾选即代表熟练 (Proficiency +2)
                       </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                      {currentClass.proficiencies?.skills?.options?.map(skillId => {
                        const skill = ALL_SKILLS.find(s => s.id === skillId);
                        if (!skill) return null;
                        
                        const isSelected = character.selectedSkills.includes(skillId);
                        const isFull = character.selectedSkills.length >= (currentClass.proficiencies?.skills?.choose || 2);
                        const isDisabled = !isSelected && isFull;

                        return (
                          <div 
                            key={skill.id}
                            onClick={() => !isDisabled && handleSkillToggle(skill.id)}
                            className={`
                              relative p-3 rounded border-2 transition-all cursor-pointer select-none flex items-center justify-between
                              ${isSelected 
                                ? 'bg-amber-100 border-amber-600 shadow-md transform scale-[1.02]' 
                                : isDisabled 
                                  ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed' 
                                  : 'bg-white/60 border-slate-400 hover:border-amber-500 hover:bg-white'
                              }
                            `}
                          >
                             <div className="flex items-center gap-2">
                               <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-amber-600 border-amber-800' : 'bg-white border-slate-400'}`}>
                                  {isSelected && <span className="text-white font-bold text-xs">✓</span>}
                               </div>
                               <div className="flex flex-col">
                                 <span className={`font-bold font-serif ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{skill.name}</span>
                                 <span className="text-[10px] text-slate-500 uppercase tracking-wider">{skill.ability.toUpperCase()}</span>
                               </div>
                               
                               {/* Tooltip Icon */}
                               <div className="group/tooltip relative ml-1">
                                  <span className="text-slate-400 cursor-help hover:text-amber-600">ⓘ</span>
                                  <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-slate-900 text-amber-50 text-xs rounded shadow-lg opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity z-50">
                                     {skill.desc}
                                  </div>
                               </div>
                             </div>

                             <div className={`text-lg font-bold font-mono ${isSelected ? 'text-amber-700' : 'text-slate-500'}`}>
                                {calculateSkillModifier(skill.id)}
                             </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-8 flex justify-center">
                        <button 
                          className="bg-slate-800 hover:bg-slate-700 text-amber-100 font-bold py-3 px-12 rounded border-2 border-slate-900 shadow-lg transition-all transform hover:scale-105 active:scale-95 uppercase tracking-widest text-lg font-serif disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={character.selectedSkills.length < (currentClass.proficiencies?.skills?.choose || 2)}
                          onClick={() => setStep(5)}
                        >
                          下一步：初始装备
                        </button>
                     </div>
                  </>
                )}
              </div>
            )}

            {/* Step 5: Equipment Selection */}
            {step === 5 && (
              <div className="animate-fade-in relative z-10">
                <div className="flex justify-between items-center border-b-2 border-slate-800 pb-2 mb-6">
                   <button onClick={() => setStep(4)} className="text-xs text-slate-600 hover:text-amber-800 uppercase tracking-wide font-bold flex items-center gap-1 transition-colors">
                     <span className="text-lg">&larr;</span> 修改技能
                   </button>
                   <h2 className="text-3xl font-bold text-slate-900 font-serif tracking-wide">初始装备</h2>
                </div>

                {/* Armor Selection */}
                <div className="mb-6">
                   <label className="block text-lg font-bold text-slate-800 uppercase tracking-wide mb-3">护甲 (Armor)</label>
                   <div className="grid grid-cols-1 gap-2">
                      {ARMOR_OPTIONS.filter(a => a.id !== 'none' && a.id !== 'shield').map(armor => (
                         <div 
                           key={armor.id}
                           onClick={() => setCharacterSheet(prev => ({ 
                             ...prev, 
                             creation: { 
                               ...prev.creation, 
                               equipment: { ...prev.creation.equipment, armor: armor.id } 
                             } 
                           }))}
                           className={`
                             relative p-3 rounded border-2 cursor-pointer transition-all flex items-center justify-between
                             ${character.equipment.armor === armor.id 
                               ? 'bg-amber-100 border-amber-600 shadow-md ring-1 ring-amber-500' 
                               : 'bg-white/60 border-slate-400 hover:border-amber-500 hover:bg-white'
                             }
                           `}
                         >
                            <div className="flex items-center gap-3">
                               <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${character.equipment.armor === armor.id ? 'border-amber-600' : 'border-slate-400'}`}>
                                  {character.equipment.armor === armor.id && <div className="w-2 h-2 rounded-full bg-amber-600"></div>}
                               </div>
                               <div>
                                  <span className="font-bold text-slate-900 block">{armor.name}</span>
                                  <span className="text-xs text-slate-500">{armor.type} | {armor.cost}</span>
                               </div>
                            </div>
                            <div className="font-serif font-bold text-slate-700 bg-slate-200 px-2 py-1 rounded text-sm">
                               AC {armor.ac}
                            </div>
                         </div>
                      ))}
                   </div>
                </div>

                {/* Shield Selection */}
                <div className="mb-6">
                   <label className="block text-lg font-bold text-slate-800 uppercase tracking-wide mb-3">盾牌 (Shield)</label>
                   <div 
                     onClick={() => setCharacterSheet(prev => ({ 
                       ...prev, 
                       creation: { 
                         ...prev.creation, 
                         equipment: { ...prev.creation.equipment, shield: !prev.creation.equipment.shield } 
                       } 
                     }))}
                     className={`
                       relative p-3 rounded border-2 cursor-pointer transition-all flex items-center justify-between max-w-md
                       ${character.equipment.shield
                         ? 'bg-amber-100 border-amber-600 shadow-md ring-1 ring-amber-500' 
                         : 'bg-white/60 border-slate-400 hover:border-amber-500 hover:bg-white'
                       }
                     `}
                   >
                      <div className="flex items-center gap-3">
                         <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${character.equipment.shield ? 'bg-amber-600 border-amber-800' : 'bg-white border-slate-400'}`}>
                            {character.equipment.shield && <span className="text-white font-bold text-xs">✓</span>}
                         </div>
                         <span className="font-bold text-slate-900">装备盾牌 (Shield)</span>
                      </div>
                      <div className="font-serif font-bold text-slate-700 bg-slate-200 px-2 py-1 rounded text-sm">
                         +2 AC
                      </div>
                   </div>
                </div>

                {/* Weapons Selection */}
                <div className="mb-8">
                   <label className="block text-lg font-bold text-slate-800 uppercase tracking-wide mb-3">武器 (Weapons)</label>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {WEAPON_OPTIONS.filter(w => w.id !== 'unarmed').map(weapon => {
                         const isSelected = character.equipment.weapons.includes(weapon.id);
                         return (
                           <div 
                             key={weapon.id}
                             onClick={() => setCharacterSheet(prev => {
                               const currentWeapons = prev.creation.equipment.weapons;
                               const isSelectedInPrev = currentWeapons.includes(weapon.id);
                               
                               const newWeapons = isSelectedInPrev 
                                 ? currentWeapons.filter(id => id !== weapon.id)
                                 : [...currentWeapons, weapon.id];

                               return { 
                                  ...prev, 
                                  creation: {
                                     ...prev.creation,
                                     equipment: { ...prev.creation.equipment, weapons: newWeapons }
                                  }
                               };
                             })}
                             className={`
                               relative p-2 rounded border cursor-pointer transition-all flex items-center gap-2
                               ${isSelected
                                 ? 'bg-amber-100 border-amber-600 shadow-sm' 
                                 : 'bg-white/60 border-slate-400 hover:border-amber-500'
                               }
                             `}
                           >
                              <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-amber-600 border-amber-800' : 'bg-white border-slate-400'}`}>
                                 {isSelected && <span className="text-white font-bold text-xs">✓</span>}
                              </div>
                              <span className="text-sm font-bold text-slate-900">{weapon.name}</span>
                              <span className="text-xs text-slate-500 ml-auto">{weapon.damage}</span>
                           </div>
                         );
                      })}
                   </div>
                </div>

                <div className="mt-8 flex justify-center">
                   <button 
                     className="bg-green-800 hover:bg-green-700 text-green-100 font-bold py-3 px-12 rounded border-2 border-green-900 shadow-lg transition-all transform hover:scale-105 active:scale-95 uppercase tracking-widest text-lg font-serif"
                     onClick={() => alert("英雄卡创建完成！")}
                   >
                     完成英雄卡
                   </button>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Right Column: Live Preview (Paper Sheet) */}
        <div className="w-full lg:w-1/2 flex flex-col h-full">
           <h3 className="text-center text-amber-500/50 uppercase tracking-[0.2em] mb-4 text-sm font-bold" style={{ color: 'rgba(245, 158, 11, 0.5)' }}>Character Sheet Preview</h3>
           
           {/* Tab Navigation */}
           <div className="flex gap-2 mb-2 px-2">
              <button 
                onClick={() => setActiveTab('combat')}
                className={`flex-1 py-2 font-bold uppercase tracking-wider text-sm transition-all border-t-2 border-l-2 border-r-2 rounded-t-lg ${activeTab === 'combat' ? 'bg-parchment text-slate-900 border-slate-800 translate-y-[2px]' : 'bg-slate-900 text-amber-500 border-slate-700 hover:bg-slate-800'}`}
              >
                战斗面板 (Combat)
              </button>
              <button 
                onClick={() => setActiveTab('bio')}
                className={`flex-1 py-2 font-bold uppercase tracking-wider text-sm transition-all border-t-2 border-l-2 border-r-2 rounded-t-lg ${activeTab === 'bio' ? 'bg-parchment text-slate-900 border-slate-800 translate-y-[2px]' : 'bg-slate-900 text-amber-500 border-slate-700 hover:bg-slate-800'}`}
              >
                档案与特性 (Bio)
              </button>
           </div>

           <div ref={previewRef} className={`flex-grow bg-parchment text-slate-900 p-6 sm:p-8 rounded-b-sm rounded-tr-sm shadow-2xl transition-transform duration-500 relative ${isExporting ? '' : ''}`} style={{ color: '#0f172a', minHeight: '600px' }}>
              {/* Paper Texture Overlay/Effects */}
              <div className="absolute inset-0 border-[12px] border-double border-slate-800/20 pointer-events-none rounded-sm" style={{ borderColor: 'rgba(30, 41, 59, 0.2)' }}></div>
              
              {/* Sheet Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start border-b-2 border-slate-800 pb-4 mb-6 gap-4" style={{ borderColor: '#1e293b' }}>
                 <div className="w-full sm:w-1/2">
                    <div className="text-xs uppercase text-slate-500 font-bold tracking-widest" style={{ color: '#64748b' }}>Character Name</div>
                    <div className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 border-b border-slate-400 min-h-[40px] italic" style={{ color: '#0f172a', borderColor: '#94a3b8' }}>
                       {character.name || "Unknown Hero"}
                    </div>
                 </div>
                 <div className="w-full sm:w-1/2 flex gap-4">
                    <div className="flex-1">
                       <div className="text-[10px] uppercase text-slate-500 font-bold" style={{ color: '#64748b' }}>Class & Level</div>
                       <div className="border-b border-slate-400 text-sm font-serif" style={{ borderColor: '#94a3b8' }}>
                          {character.class ? `${CLASSES.find(c => c.id === character.class)?.name.split(' ')[0]} Lv.${characterSheet.info.level}` : (viewingItem?.type === 'class' ? `${viewingItem.name.split(' ')[0]} (Preview)` : "—")}
                       </div>
                    </div>
                    <div className="flex-1">
                       <div className="text-[10px] uppercase text-slate-500 font-bold" style={{ color: '#64748b' }}>Race</div>
                       <div className="border-b border-slate-400 text-sm font-serif" style={{ borderColor: '#94a3b8' }}>
                          {character.race ? RACES.find(r => r.id === character.race)?.name.split(' ')[0] : (viewingItem?.type === 'race' ? `${viewingItem.name.split(' ')[0]} (Preview)` : "—")}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Content Area */}
              <div className="mt-6 relative min-h-[500px]">
                {activeTab === 'combat' ? (
                  <CombatPanel 
                    character={character} 
                    finalStats={finalStats}
                    ac={armorClass}
                    hp={maxHP}
                    speed={speed}
                    initiative={initiative}
                    proficiencyBonus={profBonusValue}
                  />
                ) : (
                  <BioPanel character={character} />
                )}
              </div>

              {/* Sheet Footer */}
              <div className="mt-8 text-center text-[10px] text-slate-400 uppercase tracking-widest" style={{ color: '#94a3b8' }}>
                 D&D 5e Character Sheet v1.0
              </div>
           </div>
           
           {/* Export Button */}
           <div className="mt-6 flex justify-end">
              <button 
                onClick={handleExportPDF}
                disabled={isExporting}
                className="bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold py-2 px-6 rounded border-2 border-amber-800 shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-wait font-serif"
              >
                {isExporting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>生成中...</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    <span>导出 PDF</span>
                  </>
                )}
              </button>
           </div>
        </div>
      </div>

      {/* Item Details Modal (Class or Race) */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
           <div className="bg-parchment border-[6px] border-double border-slate-800 rounded-lg max-w-2xl w-full shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
              {/* Paper Texture Overlay for Modal */}
              <div className="absolute inset-0 pointer-events-none opacity-10 mix-blend-multiply bg-slate-500"></div>

              {/* Modal Header */}
              <div className="bg-amber-900/10 p-6 border-b-2 border-slate-800 flex justify-between items-start relative z-10">
                 <div>
                    <h2 className="text-3xl font-bold text-slate-900 font-serif tracking-wide">{viewingItem.name}</h2>
                    <p className="text-slate-700 italic mt-1 font-serif">{viewingItem.desc}</p>
                 </div>
                 {viewingItem.type === 'class' && (
                    <div className="text-right">
                       <div className="text-xs text-slate-600 uppercase font-bold tracking-wider mb-1">生命骰</div>
                       <div className="text-2xl font-serif text-slate-900 border-2 border-slate-800 w-12 h-12 flex items-center justify-center rounded-full bg-white/50 shadow-inner">
                          {viewingItem.hitDie}
                       </div>
                    </div>
                 )}
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 relative z-10">
                 {/* Illustration */}
                 <div className="w-full h-48 sm:h-64 rounded border-2 border-slate-800 overflow-hidden relative shadow-md">
                     <img src={viewingItem.imageUrl} alt={viewingItem.name} className="absolute inset-0 w-full h-full object-cover" />
                 </div>

                 {/* Playstyle Advice (Only for Class) */}
                 {viewingItem.type === 'class' && (
                   <>
                      <div className="bg-white/40 p-4 rounded border-l-4 border-green-700 shadow-sm mb-4">
                         <h4 className="text-green-800 font-bold text-sm uppercase mb-1 tracking-wide">新手建议</h4>
                         <p className="text-slate-800 text-sm font-serif">{viewingItem.playstyle}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-4">
                         <span className="text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold">HD: d{viewingItem.hitDie}</span>
                         {viewingItem.savingThrows && (
                             <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded font-bold">
                                 豁免: {viewingItem.savingThrows.map(s => s.toUpperCase()).join(', ')}
                             </span>
                         )}
                      </div>
                   </>
                 )}

                 {/* Features / Traits */}
                 <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-400 pb-2 font-serif uppercase tracking-wide">
                       {viewingItem.type === 'class' ? '核心职业特性 (Level 1)' : '种族特质'}
                    </h3>
                    <div className="space-y-4">
                       {(viewingItem.type === 'class' ? viewingItem.features : viewingItem.traits).map((feat, idx) => (
                          <div key={idx} className="group">
                             <h4 className="font-bold text-slate-900 text-lg group-hover:text-amber-800 transition-colors font-serif">{feat.name}</h4>
                             <p className="text-slate-700 text-sm leading-relaxed mt-1 font-serif">{feat.description || feat.desc}</p>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t-2 border-slate-800 bg-amber-900/10 flex justify-between gap-4 relative z-10">
                 <button 
                   onClick={() => setViewingItem(null)}
                   className="px-6 py-3 rounded border-2 border-slate-600 text-slate-700 font-bold hover:bg-slate-200 transition-colors uppercase tracking-wider text-sm"
                 >
                    返回
                 </button>
                 <button 
                   onClick={confirmSelection}
                   className="flex-grow px-6 py-3 rounded bg-slate-800 text-amber-100 font-bold border-2 border-slate-900 shadow-lg hover:bg-slate-700 hover:text-white transition-all transform active:scale-95 uppercase tracking-widest"
                 >
                    确认选择 {viewingItem.name}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

export default App;
