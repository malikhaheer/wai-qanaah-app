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
    accentTextClass: 'text-[#1F6A52] dark:text-[#7FD1B2]',
    subtleSurfaceClass: 'bg-[#1F6A52]/[0.07] dark:bg-[#7FD1B2]/[0.10]',
  },
  letter_to_allah: {
    id: 'letter_to_allah',
    label: 'Letter to Allah',
    shortLabel: 'Letter to Allah',
    arabicLabel: 'رِسَالَةٌ إِلَى اللّٰهِ',
    description: "Write a quiet, personal letter straight to Allah Ta'ala — gratitude, tears, hopes, and unhurried honesty.",
    widgetPrompt: 'From a letter to Allah',
    titlePlaceholder: 'Subject or date of your letter (e.g., Dear Allah, on patience)…',
    bodyLabel: 'Your Letter to Allah',
    bodyPlaceholder: 'Ya Allah, You already know what lies inside my heart better than I do...',
    accentTextClass: 'text-[#7A5C38] dark:text-[#DFC298]',
    subtleSurfaceClass: 'bg-[#7A5C38]/[0.08] dark:bg-[#DFC298]/[0.10]',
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
    accentTextClass: 'text-[#A06B22] dark:text-[#E7BE74]',
    subtleSurfaceClass: 'bg-[#C4882E]/[0.09] dark:bg-[#E7BE74]/[0.10]',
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
    accentTextClass: 'text-[#9A4B3C] dark:text-[#EB9E8F]',
    subtleSurfaceClass: 'bg-[#9A4B3C]/[0.08] dark:bg-[#EB9E8F]/[0.10]',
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
    accentTextClass: 'text-[#1E6E68] dark:text-[#7AD4CC]',
    subtleSurfaceClass: 'bg-[#1E6E68]/[0.08] dark:bg-[#7AD4CC]/[0.10]',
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
    accentTextClass: 'text-[#8F4353] dark:text-[#E79CAC]',
    subtleSurfaceClass: 'bg-[#8F4353]/[0.08] dark:bg-[#E79CAC]/[0.10]',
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
    accentTextClass: 'text-[#2D5D88] dark:text-[#8DC0EC]',
    subtleSurfaceClass: 'bg-[#2D5D88]/[0.08] dark:bg-[#8DC0EC]/[0.10]',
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
    accentTextClass: 'text-[#6E568C] dark:text-[#C5B0E3]',
    subtleSurfaceClass: 'bg-[#6E568C]/[0.08] dark:bg-[#C5B0E3]/[0.10]',
  },
};

export const CATEGORY_LIST: CategoryDefinition[] = [
  CATEGORY_REGISTRY.tadabbur,
  CATEGORY_REGISTRY.letter_to_allah,
  CATEGORY_REGISTRY.world_lesson,
  CATEGORY_REGISTRY.hardship,
  CATEGORY_REGISTRY.good_deed,
  CATEGORY_REGISTRY.regret_deed,
  CATEGORY_REGISTRY.heart_to_allah,
  CATEGORY_REGISTRY.past_experience,
];
