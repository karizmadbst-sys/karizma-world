import { isSafeHttpUrl, type SiteSettings } from '../types/project';

interface SocialItem {
  id: string;
  label: string;
  url: string;
  icon: React.ReactNode;
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V8.9a6.34 6.34 0 0 0-.96-.08A6.33 6.33 0 0 0 3 15.16 6.33 6.33 0 0 0 9.33 21.5a6.33 6.33 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-.86-.08Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.33-.04-1.56-.14-2.86-.14-2.71 0-4.64 1.66-4.64 4.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.26 5 12 5 12 5s-6.26 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.74 19 12 19 12 19s6.26 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.42-4.81ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M20.32 4.37A19.8 19.8 0 0 0 15.43 2.86a13.2 13.2 0 0 0-.62 1.28 18.4 18.4 0 0 0-5.62 0 13 13 0 0 0-.63-1.28A19.7 19.7 0 0 0 3.67 4.37C.53 9.05-.32 13.61.1 18.1a19.9 19.9 0 0 0 6.08 3.07c.49-.66.93-1.36 1.3-2.1-.71-.27-1.4-.6-2.05-.98.17-.13.34-.26.5-.39a14.2 14.2 0 0 0 12.14 0c.16.13.33.26.5.39-.66.38-1.35.71-2.06.98.38.74.81 1.44 1.3 2.1a19.8 19.8 0 0 0 6.08-3.07c.5-5.21-.84-9.73-3.57-13.73ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49v-1.71c-2.78.62-3.37-1.37-3.37-1.37-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.72 0 0 .84-.27 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.42.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.6.69.49A10.24 10.24 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

interface SocialLinksBarProps {
  settings: SiteSettings;
  size?: 'sm' | 'md';
  className?: string;
}

export function SocialLinksBar({ settings, size = 'md', className = '' }: SocialLinksBarProps) {
  const items: SocialItem[] = [
    { id: 'instagram', label: 'Instagram', url: settings.instagramUrl, icon: <InstagramIcon /> },
    { id: 'tiktok', label: 'TikTok', url: settings.tiktokUrl, icon: <TikTokIcon /> },
    { id: 'facebook', label: 'Facebook', url: settings.facebookUrl, icon: <FacebookIcon /> },
    { id: 'youtube', label: 'YouTube', url: settings.youtubeUrl, icon: <YouTubeIcon /> },
    { id: 'x', label: 'X', url: settings.xUrl, icon: <XIcon /> },
    { id: 'discord', label: 'Discord', url: settings.discordUrl, icon: <DiscordIcon /> },
    { id: 'github', label: 'GitHub', url: settings.githubUrl, icon: <GitHubIcon /> },
  ].filter((item) => isSafeHttpUrl(item.url));

  if (items.length === 0) return null;

  const btnSize = size === 'sm' ? 'h-10 w-10 rounded-xl' : 'h-11 w-11 rounded-xl';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`} aria-label="Social media">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          className={`inline-flex ${btnSize} items-center justify-center border border-purple-950/15 dark:border-purple-400/22 bg-white/85 dark:bg-[#140C24]/85 text-[#110A1E] dark:text-purple-100 hover:bg-[#7C3AED] hover:border-[#7C3AED] hover:text-white dark:hover:bg-[#8B5CF6] dark:hover:border-[#8B5CF6] dark:hover:text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500`}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}
