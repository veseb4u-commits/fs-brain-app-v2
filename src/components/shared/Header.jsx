import './Header.css';

export default function Header() {
  return (
    <header className="app-header">
      <div className="logo-container">
        <a
          href="https://format-santé.com"
          target="_blank"
          rel="noopener noreferrer"
          className="logo-link"
        >
          <img
            src="/assets/images/logo.png"
            alt="Format Santé Logo"
            className="logo-image"
          />
        </a>
      </div>
      <h1 className="app-title">Jeux Cognitifs</h1>
      <p className="app-subtitle">Entraînez votre mémoire avec vos propres photos</p>
    </header>
  );
}
