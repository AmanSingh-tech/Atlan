import { ScheduleItem } from '../types';

// In a real application, you'd want to use a proper backend service
// For now, we'll simulate shareable links using URL parameters

export const generateShareableLink = async (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  }
): Promise<string> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // In a real app, you'd send this data to your backend and get a short URL back
  // For demo purposes, we'll create a base64 encoded URL parameter
  const planData = {
    saturday: weekendPlan.saturday.map(item => ({
      name: item.activity.name,
      category: item.activity.category,
      startTime: item.startTime,
      duration: item.activity.duration
    })),
    sunday: weekendPlan.sunday.map(item => ({
      name: item.activity.name,
      category: item.activity.category,
      startTime: item.startTime,
      duration: item.activity.duration
    })),
    theme: userPreferences.theme,
    mood: userPreferences.mood,
    name: userPreferences.name
  };
  
  const encodedData = btoa(JSON.stringify(planData));
  const baseUrl = window.location.origin;
  
  return `${baseUrl}/shared?plan=${encodedData}`;
};

export const parseSharedPlan = (planParam: string) => {
  try {
    const decodedData = atob(planParam);
    return JSON.parse(decodedData);
  } catch (error) {
    console.error('Error parsing shared plan:', error);
    return null;
  }
};

export const generateSocialMediaText = (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  },
  platform: 'twitter' | 'facebook' | 'instagram' | 'generic'
): string => {
  const totalActivities = weekendPlan.saturday.length + weekendPlan.sunday.length;
  const themes = {
    lazy: '😴 Relaxing',
    adventurous: '🚀 Adventurous',
    family: '👨‍👩‍👧‍👦 Family'
  };
  
  const themeEmoji = themes[userPreferences.theme as keyof typeof themes] || '✨ Amazing';
  
  switch (platform) {
    case 'twitter':
      return `Just planned my ${themeEmoji} weekend! 🎉 ${totalActivities} activities lined up. Check out my plan! #WeekendPlans #WeekendVibes #Weekendly`;
    
    case 'facebook':
      return `🎉 Excited about my upcoming weekend! I've planned ${totalActivities} ${userPreferences.theme} activities for Saturday and Sunday. From ${weekendPlan.saturday[0]?.activity.name || 'morning activities'} to ${weekendPlan.sunday[weekendPlan.sunday.length - 1]?.activity.name || 'evening fun'}, it's going to be amazing! 

What are your weekend plans? 🤔

#WeekendPlanning #WeekendVibes #Weekendly`;
    
    case 'instagram':
      return `Weekend plans are ready! ✨

${themeEmoji} vibes with ${totalActivities} amazing activities 🎯

Saturday highlights:
${weekendPlan.saturday.slice(0, 2).map(item => `• ${item.activity.name}`).join('\n')}

Sunday fun:
${weekendPlan.sunday.slice(0, 2).map(item => `• ${item.activity.name}`).join('\n')}

Who else is excited for the weekend? 🙋‍♀️

#WeekendPlanning #WeekendVibes #SelfCare #WeekendGoals #Weekendly`;
    
    default:
      return `Check out my ${themeEmoji.toLowerCase()} weekend plan! I've got ${totalActivities} activities planned for the perfect weekend. What are your plans?`;
  }
};

export const generateWhatsAppMessage = (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  _userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  }
): string => {
  const saturdayList = weekendPlan.saturday
    .map(item => `  ${item.startTime || '⏰'} ${item.activity.name}`)
    .join('\n');
    
  const sundayList = weekendPlan.sunday
    .map(item => `  ${item.startTime || '⏰'} ${item.activity.name}`)
    .join('\n');

  return `🎉 *My Weekend Plan* 🎉

*Saturday:*
${saturdayList}

*Sunday:*
${sundayList}

What do you think? Want to join me for any of these? 😊

_Created with Weekendly_`;
};

export const shareViaWhatsApp = (message: string) => {
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
};

export const shareViaEmail = (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  }
) => {
  const subject = `${userPreferences.name ? `${userPreferences.name}'s` : 'My'} Weekend Plan`;
  
  const saturdayList = weekendPlan.saturday
    .map(item => `• ${item.startTime || ''} ${item.activity.name} (${item.activity.duration}h)`)
    .join('\n');
    
  const sundayList = weekendPlan.sunday
    .map(item => `• ${item.startTime || ''} ${item.activity.name} (${item.activity.duration}h)`)
    .join('\n');

  const body = `Hi!

I wanted to share my weekend plan with you:

SATURDAY:
${saturdayList}

SUNDAY:
${sundayList}

Theme: ${userPreferences.theme.charAt(0).toUpperCase() + userPreferences.theme.slice(1)}
Mood: ${userPreferences.mood}

Want to join me for any of these activities?

Best regards,
${userPreferences.name || 'A friend'}

---
Created with Weekendly - Your Weekend Planning Assistant`;

  const emailUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = emailUrl;
};

export const copyPlanToClipboard = async (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  }
): Promise<boolean> => {
  try {
    const text = generateSocialMediaText(weekendPlan, userPreferences, 'generic');
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
};
