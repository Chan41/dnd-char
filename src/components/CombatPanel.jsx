import React from 'react';
import { calculateModifier, formatModifier } from '../characterUtils';
import { ATTRIBUTES, SKILLS, DAMAGE_TYPES } from '../data/localization';
import { weapons as WEAPON_OPTIONS } from '../data/items';
import CLASSES from '../data/classes';

const CombatPanel = ({ character, finalStats, ac, hp, speed, initiative, proficiencyBonus }) => {
  const currentClass = CLASSES.find(c => c.id === character.class);
  const savingThrows = currentClass?.savingThrows || [];

  const getSkillModifier = (skillId) => {
    const skillData = SKILLS[skillId];
    const attrId = skillData.ability;
    const isProficient = character.selectedSkills.includes(skillId);
    const attrMod = calculateModifier(finalStats[attrId]);
    return attrMod + (isProficient ? proficiencyBonus : 0);
  };

  const equippedWeapons = character.equipment.weapons.map(wId => 
    WEAPON_OPTIONS.find(w => w.id === wId)
  ).filter(Boolean);

  // Add Unarmed Strike if not present or always available
  const unarmedStrike = WEAPON_OPTIONS.find(w => w.id === 'unarmed');
  const attacks = [...equippedWeapons];
  if (unarmedStrike && !attacks.find(a => a.id === 'unarmed')) {
    attacks.push(unarmedStrike);
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Top Stats Header */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {[
          { label: '护甲等级 (AC)', value: ac, icon: '🛡️' },
          { label: '生命值 (HP)', value: hp, icon: '❤️' },
          { label: '速度 (Speed)', value: `${speed} 尺`, icon: '🦶' },
          { label: '先攻 (Init)', value: initiative, icon: '⚡' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-slate-900 text-parchment p-2 sm:p-3 rounded border-2 border-amber-600 flex flex-col items-center justify-center shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-amber-600/10 transform scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom"></div>
            <span className="text-xs sm:text-sm uppercase tracking-widest text-amber-500 font-bold mb-1 z-10">{stat.label.split(' ')[1].replace(/[()]/g, '')}</span>
            <span className="text-xl sm:text-3xl font-serif font-bold text-white z-10">{stat.value}</span>
            <span className="text-[10px] text-slate-400 mt-1 z-10">{stat.label.split(' ')[0]}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Attributes & Saves */}
        <div className="flex flex-col gap-6">
          {/* Attributes */}
          <div className="bg-white/40 p-4 rounded border border-slate-400">
            <h4 className="font-bold text-slate-800 uppercase tracking-widest border-b border-slate-400 pb-2 mb-3 text-sm">属性 (Attributes)</h4>
            <div className="space-y-2">
              {Object.entries(ATTRIBUTES).map(([key, label]) => {
                const mod = calculateModifier(finalStats[key]);
                return (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-700 w-24">{label}</span>
                    <span className="font-mono bg-slate-200 px-2 rounded text-slate-900">{finalStats[key]}</span>
                    <span className={`font-bold font-mono w-10 text-right ${mod >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {formatModifier(mod)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Saving Throws */}
          <div className="bg-white/40 p-4 rounded border border-slate-400">
            <h4 className="font-bold text-slate-800 uppercase tracking-widest border-b border-slate-400 pb-2 mb-3 text-sm">豁免检定 (Saving Throws)</h4>
            <div className="space-y-1">
              {Object.entries(ATTRIBUTES).map(([key, label]) => {
                const isProficient = savingThrows.includes(key);
                const mod = calculateModifier(finalStats[key]) + (isProficient ? proficiencyBonus : 0);
                return (
                  <div key={key} className={`flex items-center justify-between text-sm p-1 rounded ${isProficient ? 'bg-amber-100 font-bold' : ''}`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full border border-slate-500 ${isProficient ? 'bg-amber-600 border-amber-800' : 'bg-white'}`}></div>
                      <span className={`${isProficient ? 'text-slate-900' : 'text-slate-600'}`}>{label.split(' ')[0]}</span>
                    </div>
                    <span className="font-mono text-slate-900">{formatModifier(mod)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Skills */}
        <div className="bg-white/40 p-4 rounded border border-slate-400">
          <h4 className="font-bold text-slate-800 uppercase tracking-widest border-b border-slate-400 pb-2 mb-3 text-sm">技能 (Skills)</h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {Object.entries(SKILLS).map(([id, data]) => {
              const isProficient = character.selectedSkills.includes(id);
              const mod = getSkillModifier(id);
              return (
                <div key={id} className={`flex items-center justify-between text-sm p-1 rounded ${isProficient ? 'bg-amber-100' : 'hover:bg-slate-100'}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isProficient ? 'bg-amber-600' : 'bg-slate-300'}`}></div>
                    <span className={`${isProficient ? 'font-bold text-slate-900' : 'text-slate-600'}`}>{data.name} <span className="text-[10px] text-slate-400">({data.ability.toUpperCase()})</span></span>
                  </div>
                  <span className={`font-mono ${isProficient ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>{formatModifier(mod)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Attacks Section */}
      <div className="bg-white/40 p-4 rounded border border-slate-400">
        <h4 className="font-bold text-slate-800 uppercase tracking-widest border-b border-slate-400 pb-2 mb-3 text-sm">攻击 (Attacks)</h4>
        <div className="grid grid-cols-1 gap-2">
          {attacks.map((weapon, idx) => {
             const isFinesse = weapon.properties?.includes('finesse');
             const isRanged = weapon.properties?.includes('ammunition') || weapon.properties?.includes('thrown'); // Simple check
             
             // Simple logic: Str for melee, Dex for ranged. Finesse uses higher of Str/Dex.
             // This logic should ideally be in characterUtils, but inline is fine for now.
             const strMod = calculateModifier(finalStats.str);
             const dexMod = calculateModifier(finalStats.dex);
             
             let attackMod = strMod;
             if (isRanged) attackMod = dexMod;
             else if (isFinesse) attackMod = Math.max(strMod, dexMod);
             
             // Add proficiency if proficient (assuming proficient with all simple/martial for now or checking class)
             // For MVP, assuming proficiency with equipped weapons
             const hitBonus = attackMod + proficiencyBonus;
             
             // Damage bonus usually matches ability mod used (except offhand, but ignoring that for now)
             const damageBonus = attackMod;
             
             return (
               <div key={`${weapon.id}-${idx}`} className="flex items-center justify-between p-2 bg-white border border-slate-300 rounded shadow-sm">
                 <div className="flex flex-col">
                   <span className="font-bold text-slate-900">{weapon.name}</span>
                   <span className="text-[10px] text-slate-500 italic">
                     {weapon.properties?.join(', ') || '无属性'}
                   </span>
                 </div>
                 <div className="flex items-center gap-4 text-sm">
                   <div className="flex flex-col items-center">
                     <span className="font-bold text-slate-800">{formatModifier(hitBonus)}</span>
                     <span className="text-[10px] text-slate-500">命中</span>
                   </div>
                   <div className="flex flex-col items-center min-w-[60px]">
                     <span className="font-bold text-slate-800">{weapon.damage} {damageBonus > 0 ? `+ ${damageBonus}` : ''}</span>
                     <span className="text-[10px] text-slate-500">{DAMAGE_TYPES[weapon.damageType] || weapon.damageType}</span>
                   </div>
                 </div>
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
};

export default CombatPanel;
