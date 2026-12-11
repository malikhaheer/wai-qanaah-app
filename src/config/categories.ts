import { EntryCategory } from '../types/journal';

export interface CategoryDefinition {
  id: EntryCategory;
  label: string;
  shortLabel: string;
  arabicLabel: string;
  description: string;
  widgetPrompt: string;
  titlePlaceholder: string;
  bodyLabel: string;
  bodyPlaceholder: string;
  accentTextClass: string;
  subtleSurfaceClass: string;
}

/**
 * Declarative registry for all reflection pillars.
 * To add a new reflection type in future updates, add its EntryCategory key and definition here.
 */
export const CATEGORY_REGISTRY: Record<EntryCategory, CategoryDefinition> = {
  tadabbur: {
    id: 'tadabbur',
    label: 'Tadabbur Notes',
    shortLabel: 'Tadabbur',
    arabicLabel: 'تَدَبُّرٌ',
    description: "Deep contemplation of the Qur'an and the lesson it awakened in your heart.",
    widgetPrompt: "From your Tadabbur",
    titlePlaceholder: 'What verse or meaning paused your heart today?',
    bodyLabel: 'Reflection & Context',
    bodyPlaceholder: 'Write what you noticed while reflecting on the ayah...',
    accentTextClass: 'text-[#2E4A3E] dark:text-[#9EB3A2]',
    subtleSurfaceClass: 'bg-[#2E4A3E]/[0.05] dark:bg-[#9EB3A2]/[0.08]',
  },
  world_lesson: {
    id: 'world_lesson',
    label: 'Lessons from Life',
    shortLabel: 'Life Lesson',
    arabicLabel: 'عِبْرَةٌ',
    description: 'Wisdom observed from people, nature, conversations, and the wider world.',
    widgetPrompt: 'A lesson from the world',
    titlePlaceholder: 'What truth did the world teach you today?',
    bodyLabel: 'What Happened',
    bodyPlaceholder: 'Describe the moment, observation, or insight from today...',
    accentTextClass: 'text-[#6A5A3E] dark:text-[#D5BE9C]',
    subtleSurfaceClass: 'bg-[#B39468]/[0.08] dark:bg-[#D5BE9C]/[0.08]',
  },
  hardship: {
    id: 'hardship',
    label: 'Hardships & Strength',
    shortLabel: 'Hardship',
    arabicLabel: 'صَبْرٌ وَقُوَّةٌ',
    description: 'Daily difficulties, what they taught you, and how they shaped your resilience.',
    widgetPrompt: 'Strength born from hardship',
    titlePlaceholder: 'Name the hardship or test you faced today',
    bodyLabel: 'What Hardship I Faced',
    bodyPlaceholder: 'Write honestly about the weight or difficulty you experienced...',
    accentTextClass: 'text-[#735147] dark:text-[#D8B4A6]',
    subtleSurfaceClass: 'bg-[#8F6558]/[0.07] dark:bg-[#D8B4A6]/[0.08]',
  },
  good_deed: {
    id: 'good_deed',
    label: 'Pure Good Deeds',
    shortLabel: 'Good Deed',
    arabicLabel: 'إِخْلَاصٌ',
    description: 'Quiet acts of goodness done purely for the sake of Allah alone.',
    widgetPrompt: 'A quiet deed for Allah',
    titlePlaceholder: 'What good deed did you offer purely for Allah?',
    bodyLabel: 'The Act of Goodness',
    bodyPlaceholder: 'Keep this private record to nurture gratitude and sincerity...',
    accentTextClass: 'text-[#39574B] dark:text-[#A4C1B2]',
    subtleSurfaceClass: 'bg-[#39574B]/[0.06] dark:bg-[#A4C1B2]/[0.08]',
  },
  regret_deed: {
    id: 'regret_deed',
    label: "Deeds I Did Which I Shouldn't",
    shortLabel: 'Slips & Tawbah',
    arabicLabel: 'مُحَاسَبَةٌ وَتَوْبَةٌ',
    description: "Honest self-accountability for slips you shouldn't have done today, amends, and istighfar.",
    widgetPrompt: 'Self-accountability & tawbah',
    titlePlaceholder: "What did I do today that I shouldn't have done?",
    bodyLabel: 'What Happened Honestly',
    bodyPlaceholder: 'Acknowledge the slip honestly without despair, seeking Allah’s mercy...',
    accentTextClass: 'text-[#7A4B42] dark:text-[#DFAAA0]',
    subtleSurfaceClass: 'bg-[#7A4B42]/[0.07] dark:bg-[#DFAAA0]/[0.08]',
  },
  heart_to_allah: {
    id: 'heart_to_allah',
    label: "Heart to Allah & Du'a",
    shortLabel: "Du'a & Heart",
    arabicLabel: 'مُنَاجَاةٌ وَدُعَاءٌ',
    description: "Problems you carry, what you wish to confide in Allah Ta'ala, and your du'a.",
    widgetPrompt: "Whispered to Allah Ta'ala",
    titlePlaceholder: "What is on your heart for Allah Ta'ala today?",
    bodyLabel: "What I Want to Share with Allah",
    bodyPlaceholder: 'Speak freely and honestly to your Lord without filter...',
    accentTextClass: 'text-[#4D5A68] dark:text-[#B4C4D4]',
    subtleSurfaceClass: 'bg-[#4D5A68]/[0.06] dark:bg-[#B4C4D4]/[0.08]',
  },
  past_experience: {
    id: 'past_experience',
    label: 'Past Experiences',
    shortLabel: 'Past Memory',
    arabicLabel: 'ذِكْرَىٰ وَحِكْمَةٌ',
    description: 'Past seasons and moments that remind you how far Allah has carried you.',
    widgetPrompt: 'From a past experience',
    titlePlaceholder: 'Which past experience still guides you?',
    bodyLabel: 'The Experience',
    bodyPlaceholder: 'Recall what happened and how Allah saw you through it...',
    accentTextClass: 'text-[#6B5B4B] dark:text-[#CDBCA8]',
    subtleSurfaceClass: 'bg-[#8A7560]/[0.07] dark:bg-[#CDBCA8]/[0.08]',
  },
};

export const CATEGORY_LIST: CategoryDefinition[] = [
  CATEGORY_REGISTRY.tadabbur,
  CATEGORY_REGISTRY.world_lesson,
  CATEGORY_REGISTRY.hardship,
  CATEGORY_REGISTRY.good_deed,
  CATEGORY_REGISTRY.regret_deed,
  CATEGORY_REGISTRY.heart_to_allah,
  CATEGORY_REGISTRY.past_experience,
];
