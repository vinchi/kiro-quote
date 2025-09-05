import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'kiro_quote.db');

export class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(DB_PATH);
    this.initializeTables();
  }

  private async initializeTables(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // Create options table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS options (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL CHECK (category IN ('website_type', 'design', 'feature', 'page')),
            name TEXT NOT NULL,
            price INTEGER NOT NULL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Create indexes for options
        this.db.run('CREATE INDEX IF NOT EXISTS idx_options_category ON options(category)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_options_price ON options(price)');

        // Create quotes table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS quotes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            selected_options TEXT NOT NULL,
            total_price INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            user_email TEXT
          )
        `);

        // Create indexes for quotes
        this.db.run('CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at DESC)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_quotes_total_price ON quotes(total_price DESC)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_quotes_user_email ON quotes(user_email)');

        // Create admin_users table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS admin_users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Insert initial data
        this.insertInitialData();
        resolve();
      });
    });
  }

  private insertInitialData(): void {
    // Check if options already exist
    this.db.get('SELECT COUNT(*) as count FROM options', (err, row: any) => {
      if (err) {
        console.error('Error checking options:', err);
        return;
      }

      if (row.count === 0) {
        const optionsData = [
          ['website_type', '회사 소개 사이트', 500000],
          ['website_type', '쇼핑몰', 1500000],
          ['website_type', '포트폴리오 사이트', 800000],
          ['website_type', '블로그', 400000],
          ['design', '템플릿 기반 디자인', 200000],
          ['design', '맞춤형 디자인', 800000],
          ['feature', '회원가입/로그인', 200000],
          ['feature', '게시판 (공지사항, Q&A)', 300000],
          ['feature', '결제 시스템 연동', 500000],
          ['feature', '갤러리/포트폴리오', 250000],
          ['feature', '예약 시스템', 400000],
          ['feature', 'SNS 로그인 연동', 150000],
          ['feature', '구글 로그인', 120000],
          ['feature', '네이버 로그인', 120000],
          ['feature', '카카오 로그인', 120000],
          ['feature', '페이스북 로그인', 120000],
          ['feature', '애플 로그인', 150000],
          ['feature', '반응형 웹 디자인', 300000],
          ['page', '추가 페이지당', 50000]
        ];

        const stmt = this.db.prepare('INSERT INTO options (category, name, price) VALUES (?, ?, ?)');
        optionsData.forEach(([category, name, price]) => {
          stmt.run(category, name, price);
        });
        stmt.finalize();
      }
    });

    // Check if admin user already exists
    this.db.get('SELECT COUNT(*) as count FROM admin_users', (err, row: any) => {
      if (err) {
        console.error('Error checking admin users:', err);
        return;
      }

      if (row.count === 0) {
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        this.db.run('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)', ['admin', hashedPassword]);
      }
    });
  }

  // Options methods
  getAllOptions(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.db.all('SELECT * FROM options ORDER BY category, name', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getOptionById(id: number): Promise<any> {
    return new Promise((resolve, reject) => {
      this.db.get('SELECT * FROM options WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  createOption(category: string, name: string, price: number): Promise<number> {
    return new Promise((resolve, reject) => {
      this.db.run('INSERT INTO options (category, name, price) VALUES (?, ?, ?)', [category, name, price], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }

  updateOption(id: number, category: string, name: string, price: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.run('UPDATE options SET category = ?, name = ?, price = ? WHERE id = ?', [category, name, price, id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  deleteOption(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.run('DELETE FROM options WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  // Quotes methods
  createQuote(selectedOptions: string, totalPrice: number, userEmail?: string): Promise<number> {
    return new Promise((resolve, reject) => {
      this.db.run('INSERT INTO quotes (selected_options, total_price, user_email) VALUES (?, ?, ?)', 
        [selectedOptions, totalPrice, userEmail], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }

  getAllQuotes(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.db.all('SELECT * FROM quotes ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  // Admin methods
  getAdminByUsername(username: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.db.get('SELECT * FROM admin_users WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  close(): void {
    this.db.close();
  }
}

export const database = new Database();