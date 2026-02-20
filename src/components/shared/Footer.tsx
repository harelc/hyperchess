export function Footer() {
  return (
    <footer
      className="w-full text-center py-6 px-6 flex flex-col items-center gap-3"
      style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.85rem' }}
    >
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <span>© Harel Cain</span>
        <span style={{ opacity: 0.4 }}>|</span>
        <a
          href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:underline"
          style={{ color: 'var(--gold)' }}
        >
          CC BY-NC-SA 4.0
        </a>
        <span style={{ opacity: 0.4 }}>|</span>
        <a
          href="https://github.com/harelc/hyperchess"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:underline"
          style={{ color: 'var(--gold)' }}
        >
          Source Code
        </a>
      </div>
      <a
        href="https://www.buymeacoffee.com/harelc"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-[1.03]"
        style={{ background: '#FFDD00', color: '#000' }}
      >
        <img src="https://cdn.buymeacoffee.com/buttons/bmc-new-btn-logo.svg" alt="" width="18" height="18" />
        <span>Buy me a coffee</span>
      </a>
    </footer>
  );
}
