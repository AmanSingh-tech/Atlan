import { ScheduleItem } from '../types';

interface PosterConfig {
  width: number;
  height: number;
  background: string;
  textColor: string;
  accentColor: string;
}

const POSTER_CONFIGS = {
  lazy: {
    width: 1080,
    height: 1080,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    textColor: '#ffffff',
    accentColor: '#ffd89b'
  },
  adventurous: {
    width: 1080,
    height: 1080,
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    textColor: '#ffffff',
    accentColor: '#4facfe'
  },
  family: {
    width: 1080,
    height: 1080,
    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    textColor: '#ffffff',
    accentColor: '#43e97b'
  }
};

export const generateWeekendPoster = async (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  },
  canvas: HTMLCanvasElement | null
): Promise<string> => {
  if (!canvas) {
    throw new Error('Canvas element is required');
  }

  const config = POSTER_CONFIGS[userPreferences.theme as keyof typeof POSTER_CONFIGS] || POSTER_CONFIGS.lazy;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Unable to get canvas context');
  }

  // Set canvas size
  canvas.width = config.width;
  canvas.height = config.height;

  // Create gradient background
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  if (config.background.includes('gradient')) {
    // Parse gradient colors (simplified)
    if (userPreferences.theme === 'lazy') {
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
    } else if (userPreferences.theme === 'adventurous') {
      gradient.addColorStop(0, '#f093fb');
      gradient.addColorStop(1, '#f5576c');
    } else {
      gradient.addColorStop(0, '#4facfe');
      gradient.addColorStop(1, '#00f2fe');
    }
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add overlay pattern
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 20; i++) {
    ctx.beginPath();
    ctx.arc(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      Math.random() * 100 + 20,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Title
  ctx.fillStyle = config.textColor;
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('My Weekend Plan', canvas.width / 2, 120);

  // User name
  if (userPreferences.name) {
    ctx.font = '32px Arial, sans-serif';
    ctx.fillStyle = config.accentColor;
    ctx.fillText(`by ${userPreferences.name}`, canvas.width / 2, 170);
  }

  // Theme indicator
  ctx.font = '24px Arial, sans-serif';
  ctx.fillStyle = config.textColor;
  ctx.fillText(`${userPreferences.theme.toUpperCase()} MOOD`, canvas.width / 2, 220);

  // Days
  const startY = 280;
  const dayHeight = 350;

  // Saturday
  ctx.fillStyle = config.textColor;
  ctx.font = 'bold 48px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATURDAY', 80, startY);

  ctx.font = '28px Arial, sans-serif';
  let yPos = startY + 50;
  weekendPlan.saturday.slice(0, 4).forEach((item) => {
    ctx.fillStyle = config.accentColor;
    ctx.fillText(`${item.startTime || ''}`, 80, yPos);
    ctx.fillStyle = config.textColor;
    ctx.fillText(item.activity.name, 200, yPos);
    yPos += 40;
  });

  if (weekendPlan.saturday.length > 4) {
    ctx.fillStyle = config.textColor;
    ctx.fillText(`+${weekendPlan.saturday.length - 4} more activities`, 80, yPos);
  }

  // Sunday
  const sundayY = startY + dayHeight;
  ctx.fillStyle = config.textColor;
  ctx.font = 'bold 48px Arial, sans-serif';
  ctx.fillText('SUNDAY', 80, sundayY);

  ctx.font = '28px Arial, sans-serif';
  yPos = sundayY + 50;
  weekendPlan.sunday.slice(0, 4).forEach((item) => {
    ctx.fillStyle = config.accentColor;
    ctx.fillText(`${item.startTime || ''}`, 80, yPos);
    ctx.fillStyle = config.textColor;
    ctx.fillText(item.activity.name, 200, yPos);
    yPos += 40;
  });

  if (weekendPlan.sunday.length > 4) {
    ctx.fillStyle = config.textColor;
    ctx.fillText(`+${weekendPlan.sunday.length - 4} more activities`, 80, yPos);
  }

  // Footer
  ctx.font = '24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = config.accentColor;
  ctx.fillText('Created with Weekendly', canvas.width / 2, canvas.height - 60);

  // Convert to data URL
  return canvas.toDataURL('image/png', 0.9);
};

export const generateInstagramStoryPoster = async (
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  },
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  },
  canvas: HTMLCanvasElement | null
): Promise<string> => {
  if (!canvas) {
    throw new Error('Canvas element is required');
  }

  // Instagram Story dimensions (9:16 ratio)
  canvas.width = 1080;
  canvas.height = 1920;

  const config = POSTER_CONFIGS[userPreferences.theme as keyof typeof POSTER_CONFIGS] || POSTER_CONFIGS.lazy;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Unable to get canvas context');
  }

  // Create gradient background
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  if (userPreferences.theme === 'lazy') {
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
  } else if (userPreferences.theme === 'adventurous') {
    gradient.addColorStop(0, '#f093fb');
    gradient.addColorStop(1, '#f5576c');
  } else {
    gradient.addColorStop(0, '#4facfe');
    gradient.addColorStop(1, '#00f2fe');
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = config.textColor;
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Weekend', canvas.width / 2, 200);
  ctx.fillText('Plans', canvas.width / 2, 280);

  // Content area
  const contentY = 400;
  const dayHeight = 600;

  // Saturday
  ctx.fillStyle = config.textColor;
  ctx.font = 'bold 56px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SATURDAY', canvas.width / 2, contentY);

  ctx.font = '36px Arial, sans-serif';
  let yPos = contentY + 80;
  weekendPlan.saturday.slice(0, 3).forEach((item) => {
    ctx.fillStyle = config.accentColor;
    const timeText = item.startTime || '';
    const activityText = item.activity.name;
    ctx.fillText(`${timeText} ${activityText}`, canvas.width / 2, yPos);
    yPos += 60;
  });

  // Sunday
  const sundayY = contentY + dayHeight;
  ctx.fillStyle = config.textColor;
  ctx.font = 'bold 56px Arial, sans-serif';
  ctx.fillText('SUNDAY', canvas.width / 2, sundayY);

  ctx.font = '36px Arial, sans-serif';
  yPos = sundayY + 80;
  weekendPlan.sunday.slice(0, 3).forEach((item) => {
    ctx.fillStyle = config.accentColor;
    const timeText = item.startTime || '';
    const activityText = item.activity.name;
    ctx.fillText(`${timeText} ${activityText}`, canvas.width / 2, yPos);
    yPos += 60;
  });

  return canvas.toDataURL('image/png', 0.9);
};
