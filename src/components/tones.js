// Pastel tones used for icon chips, bars and tiles (from the Learnium gradient set)
export const tones = {
  blue: { bg: '#eaf0ff', fg: '#2557e8', bar: 'linear-gradient(90deg,#bfe3f7,#8fb0f7)', wash: 'rgba(168,196,247,.55)' },
  peach: { bg: '#ffe9e2', fg: '#b3402a', bar: 'linear-gradient(90deg,#ffd1c4,#ff9d8a)', wash: 'rgba(255,205,190,.6)' },
  pink: { bg: '#fbe3ef', fg: '#a8286f', bar: 'linear-gradient(90deg,#f7c3dc,#ee8dbc)', wash: 'rgba(247,182,214,.55)' },
  violet: { bg: '#ece5fd', fg: '#5a3fc0', bar: 'linear-gradient(90deg,#d9c8fb,#a68ff0)', wash: 'rgba(196,176,247,.55)' },
  sky: { bg: '#e1f2fb', fg: '#0b6a9a', bar: 'linear-gradient(90deg,#bfe3f7,#7cc4ec)', wash: 'rgba(191,227,247,.7)' },
  green: { bg: '#e4f6ec', fg: '#138a5a', bar: 'linear-gradient(90deg,#bdebd2,#5cc98a)', wash: 'rgba(189,235,210,.6)' },
  amber: { bg: '#fff3d6', fg: '#a86a0c', bar: 'linear-gradient(90deg,#fde7a8,#f6c445)', wash: 'rgba(253,231,168,.6)' },
  red: { bg: '#fde8eb', fg: '#c42b3f', bar: 'linear-gradient(90deg,#fbc2cb,#f0697d)', wash: 'rgba(251,194,203,.6)' },
  ink: { bg: '#eceef2', fg: '#15171c', bar: 'linear-gradient(90deg,#c9ccd4,#6b7280)', wash: 'rgba(220,222,230,.6)' },
};
export const tone = (k) => tones[k] || tones.blue;
export const avatarTones = ['peach', 'pink', 'violet', 'sky', 'blue', 'green', 'amber'];
export const hashTone = (s = '') => avatarTones[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % avatarTones.length];
