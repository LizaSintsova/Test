import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>TetrisHub</h3>
            <Link href="#">О нас</Link>
            <Link href="#">Контакты</Link>
          </div>
          <div className="footer-section">
            <h3>Сообщество</h3>
            <Link href="/articles">Статьи</Link>
            <Link href="/forum">Форум</Link>
            <Link href="/memes">Мемы</Link>
          </div>
          <div className="footer-section">
            <h3>Поддержка</h3>
            <Link href="#">Помощь</Link>
            <Link href="#">Правила</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 TetrisHub. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}