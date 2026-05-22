# backend/migrate_db.py
import sqlite3

DB_PATH = "education.db"

def migrate():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 检查classes表是否有subject列
    cursor.execute("PRAGMA table_info(classes)")
    columns = [col[1] for col in cursor.fetchall()]

    if 'subject' not in columns:
        print("添加 subject 列到 classes 表...")
        cursor.execute("ALTER TABLE classes ADD COLUMN subject TEXT")

    # 检查class_roster表是否存在
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='class_roster'")
    if not cursor.fetchone():
        print("创建 class_roster 表...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS class_roster (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_id INTEGER NOT NULL,
                student_name TEXT NOT NULL,
                student_number TEXT NOT NULL,
                is_verified INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (class_id) REFERENCES classes(id),
                UNIQUE(class_id, student_number)
            )
        """)

    conn.commit()
    conn.close()
    print("数据库迁移完成！")

if __name__ == "__main__":
    migrate()