// Tamaños del escudo (y de las iniciales cuando no hay escudo)
export type LogoSize = 'xs' | 'sm' | 'md' | 'xl';

export const LOGO_BOX: Record<LogoSize, string> = {
  xs: 'size-5.5',
  sm: 'size-7',
  md: 'size-8',
  xl: 'size-[clamp(64px,16vw,140px)] shadow-[0_6px_24px_rgba(0,0,0,.4)] portrait-sm:size-18',
};

export const INITIALS_TEXT: Record<LogoSize, string> = {
  xs: 'text-[9px]',
  sm: 'text-xs',
  md: 'text-xs',
  xl: 'text-[clamp(22px,5vw,44px)]',
};
