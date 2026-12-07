// Small brand icons shared by the browser's bookmarks bar and the phone's dock.

export const GithubIcon = ({ className = 'h-full w-full' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)

export const LinkedinIcon = ({ className = 'h-full w-full' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
)

/** An envelope: solid body (currentColor) with a light flap line (`flap`). */
export const MailIcon = ({ className = 'h-full w-full', flap = '#fff' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <rect x="2.5" y="5" width="19" height="14" rx="3.2" fill="currentColor" />
    <path d="M4.6 8.6 10.9 13a2.1 2.1 0 0 0 2.2 0l6.3-4.4" stroke={flap} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const FileIcon = ({ className = 'h-full w-full', fold = '#fff' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path d="M6 2.5h7.5L19.5 8.5V19A2.5 2.5 0 0 1 17 21.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5h-1Z" fill="currentColor" />
    <path d="M13.5 2.8V8a.8.8 0 0 0 .8.8h5" stroke={fold} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M8 13h8M8 16.4h5.5" stroke={fold} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)
