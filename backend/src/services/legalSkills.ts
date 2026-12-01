import skillsData from './legalSkills.json';

export const legalSkills: Record<string, string> = skillsData;

export function getSkillPrompt(skill: string): string {
  return skillsData[skill] || '';
}
