import React from 'react';
import RACES from '../data/races';
import CLASSES from '../data/classes';
import { armor as ARMOR_OPTIONS, weapons as WEAPON_OPTIONS, adventuringGear as GEAR_OPTIONS } from '../data/items';

const BioPanel = ({ character }) => {
  const currentRace = RACES.find(r => r.id === character.race);
  const currentClass = CLASSES.find(c => c.id === character.class);
  const subrace = currentRace?.subraces?.find(sr => sr.id === character.subrace); // Assuming subrace stored in character, though app state might be simplified currently

  // Get item names
  const armorName = ARMOR_OPTIONS.find(a => a.id === character.equipment.armor)?.name || '无护甲';
  const weaponNames = character.equipment.weapons.map(wId => 
    WEAPON_OPTIONS.find(w => w.id === wId)?.name
  ).filter(Boolean);
  
  const hasShield = character.equipment.shield;

  return (
    <div className="flex flex-col gap-6 animate-fade-in text-slate-900">
      {/* Race Traits */}
      <section>
        <h3 className="font-bold text-amber-800 uppercase tracking-widest border-b-2 border-amber-600 mb-3 pb-1 flex items-center gap-2">
          <span>🧬</span> 种族特质 (Racial Traits)
        </h3>
        {currentRace ? (
          <div className="space-y-4">
            <div className="bg-white/40 p-3 rounded border border-slate-300">
               <h4 className="font-bold text-lg">{currentRace.name}</h4>
               <p className="text-sm italic text-slate-600 mt-1">{currentRace.desc}</p>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {currentRace.traits.map((trait, idx) => (
                <div key={idx} className="bg-white/30 p-2 rounded">
                  <span className="font-bold text-slate-800 block">{trait.name}</span>
                  <span className="text-sm text-slate-700">{trait.description}</span>
                </div>
              ))}
              {/* Subrace Traits would go here if implemented */}
            </div>
          </div>
        ) : (
          <p className="text-slate-500 italic">尚未选择种族...</p>
        )}
      </section>

      {/* Class Features */}
      <section>
        <h3 className="font-bold text-amber-800 uppercase tracking-widest border-b-2 border-amber-600 mb-3 pb-1 flex items-center gap-2">
          <span>⚔️</span> 职业特性 (Class Features)
        </h3>
        {currentClass ? (
          <div className="space-y-4">
            <div className="bg-white/40 p-3 rounded border border-slate-300">
               <h4 className="font-bold text-lg">{currentClass.name}</h4>
               <div className="flex gap-4 mt-2 text-xs font-bold text-slate-600 uppercase">
                 <span>生命骰: d{currentClass.hitDie}</span>
                 <span>首选属性: {currentClass.savingThrows.join(', ').toUpperCase()}</span>
               </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {currentClass.features.map((feature, idx) => (
                <div key={idx} className="bg-white/30 p-2 rounded">
                  <span className="font-bold text-slate-800 block">{feature.name}</span>
                  <span className="text-sm text-slate-700">{feature.description}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-slate-500 italic">尚未选择职业...</p>
        )}
      </section>

      {/* Background Story */}
      <section>
        <h3 className="font-bold text-amber-800 uppercase tracking-widest border-b-2 border-amber-600 mb-3 pb-1 flex items-center gap-2">
          <span>📜</span> 背景故事 (Biography)
        </h3>
        <div className="bg-white/40 p-4 rounded border border-slate-300 min-h-[100px] text-sm whitespace-pre-wrap font-serif">
          {character.text?.backgroundStory || "暂无背景故事..."}
        </div>
      </section>

      {/* Inventory */}
      <section>
        <h3 className="font-bold text-amber-800 uppercase tracking-widest border-b-2 border-amber-600 mb-3 pb-1 flex items-center gap-2">
          <span>🎒</span> 物品清单 (Inventory)
        </h3>
        <div className="bg-white/40 p-4 rounded border border-slate-300 text-sm">
          <ul className="list-disc list-inside space-y-1">
             <li>{armorName}</li>
             {hasShield && <li>盾牌 (Shield)</li>}
             {weaponNames.map((w, i) => <li key={i}>{w}</li>)}
             <li className="text-slate-500 italic">冒险者初始装备包 (未展开)</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default BioPanel;
