import type { Metadata } from "next";
import "./globals.css";

const themeBootstrap = `
  (() => {
    try {
      const allowed = ['default','dark','rose','green','orange','red','violet','custom'];
      const stored = localStorage.getItem('pm-theme');
      const saved = stored === 'light' ? 'default' : stored;
      const theme = allowed.includes(saved) ? saved : 'default';
      document.documentElement.dataset.theme = theme;
      if (theme === 'custom') {
        const custom = JSON.parse(localStorage.getItem('pm-custom-theme-v1') || '{}');
        const defaults = { background:'#f4f8f7', foreground:'#18332f', surface:'#ffffff', surfaceMuted:'#e5f1ee', border:'#bfd8d2', muted:'#55736c', accent:'#147d72', accentHover:'#0f6259', focus:'#147d72', colorScheme:'light' };
        const value = { ...defaults, ...custom };
        const colors = { '--background':value.background, '--foreground':value.foreground, '--surface':value.surface, '--surface-muted':value.surfaceMuted, '--border':value.border, '--muted':value.muted, '--accent':value.accent, '--accent-hover':value.accentHover, '--focus':value.focus };
        Object.entries(colors).forEach(([property, color]) => { if (/^#[0-9a-f]{6}$/i.test(color)) document.documentElement.style.setProperty(property, color); });
        document.documentElement.style.colorScheme = value.colorScheme === 'dark' ? 'dark' : 'light';
      }
    } catch {
      document.documentElement.dataset.theme = 'default';
    }
  })();
`;

export const metadata: Metadata = {
  title: {
    default: "PMO Dashboard",
    template: "%s | PMO Dashboard",
  },
  description: "Governed project portfolio reporting from your Excel workflow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
