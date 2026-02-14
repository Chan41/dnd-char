
// Helper functions for character sheet calculations

export const calculateModifier = (score) => {
  const mod = Math.floor((score - 10) / 2);
  return mod; // Returns number. Formatting to "+N" should be done in UI if needed.
};

export const formatModifier = (mod) => {
  return mod >= 0 ? `+${mod}` : `${mod}`;
};

/**
 * Calculate Armor Class
 * @param {number} dexMod - Dexterity Modifier
 * @param {object} equipment - { armor: string (id), shield: boolean }
 * @param {object} armorData - The specific armor object from ARMOR_OPTIONS corresponding to equipment.armor
 * @param {string} classId - (Optional) for Unarmored Defense (monk/barbarian)
 * @param {number} conMod - (Optional) for Barbarian Unarmored Defense
 * @param {number} wisMod - (Optional) for Monk Unarmored Defense
 */
export const calculateAC = (dexMod, equipment, armorData, classId = null, conMod = 0, wisMod = 0) => {
  let ac = 10 + dexMod;

  if (!armorData || armorData.type === 'none') {
    // Unarmored Defense
    if (classId === 'monk') {
      ac = 10 + dexMod + wisMod;
    } else if (classId === 'barbarian') {
      ac = 10 + dexMod + conMod;
    } else {
      ac = 10 + dexMod;
    }
  } else {
    // Armored
    switch (armorData.type) {
      case 'heavy':
        ac = armorData.ac;
        break;
      case 'medium':
        ac = armorData.ac + Math.min(dexMod, 2);
        break;
      case 'light':
        ac = armorData.ac + dexMod;
        break;
      default:
        ac = 10 + dexMod;
    }
  }

  if (equipment && equipment.shield) {
    ac += 2;
  }

  return ac;
};

export const calculateHP = (classData, conMod, level) => {
  if (!classData) return 0;
  
  const hitDieValue = typeof classData.hitDie === 'string' 
    ? parseInt(classData.hitDie.replace('d', '')) 
    : classData.hitDie;
    
  // Level 1: Max Hit Die + Con Mod
  // Higher levels (simplified average): (HitDie/2 + 1 + Con Mod) * (Level - 1) + (HitDie + Con Mod)
  // For now, assuming Level 1 based on current app state, but supporting level param
  
  const level1HP = Math.max(1, hitDieValue + conMod);
  
  if (level === 1) return level1HP;
  
  // Simple average for higher levels
  const avgHPPerLevel = Math.max(1, (hitDieValue / 2) + 1 + conMod);
  return level1HP + (avgHPPerLevel * (level - 1));
};

export const calculateInitiative = (dexMod) => {
  return dexMod;
};

export const calculatePassivePerception = (wisMod, selectedSkills) => {
  const isProficient = selectedSkills.includes('perception');
  return 10 + wisMod + (isProficient ? 2 : 0);
};

export const getProficiencyBonus = (level) => {
  return Math.ceil(1 + (level / 4)); // +2 at lv1-4, +3 at lv5-8, etc.
};
