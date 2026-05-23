# backend/fix_database.py
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'data', 'education.db')

def fix_student_classes_table():
    """修复 student_classes 表，允许 student_id 为 NULL"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # 检查当前表结构
        cursor.execute("PRAGMA table_info(student_classes)")
        columns = cursor.fetchall()
        print("当前 student_classes 表结构:")
        for col in columns:
            print(f"  - {col[1]}: {col[2]}, notnull={col[3]}")

        # 检查 student_id 是否允许 NULL
        student_id_notnull = None
        for col in columns:
            if col[1] == 'student_id':
                student_id_notnull = col[3]
                break

        if student_id_notnull == 1:
            print("\n需要修复：student_id 不允许为 NULL")

            # 创建新表
            cursor.execute("""
                CREATE TABLE student_classes_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id INTEGER,
                    class_id INTEGER NOT NULL,
                    student_name TEXT NOT NULL,
                    student_number TEXT NOT NULL,
                    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    is_active INTEGER DEFAULT 1
                )
            """)

            # 复制数据
            cursor.execute("""
                INSERT INTO student_classes_new (id, student_id, class_id, student_name, student_number, joined_at, is_active)
                SELECT id, student_id, class_id, student_name, student_number, joined_at, is_active
                FROM student_classes
            """)

            # 删除旧表
            cursor.execute("DROP TABLE student_classes")

            # 重命名新表
            cursor.execute("ALTER TABLE student_classes_new RENAME TO student_classes")

            conn.commit()
            print("✅ 表结构修复完成：student_id 现在允许为 NULL")
        else:
            print("✅ student_id 已经允许为 NULL，无需修复")

        # 验证修复结果
        cursor.execute("PRAGMA table_info(student_classes)")
        columns = cursor.fetchall()
        print("\n修复后的 student_classes 表结构:")
        for col in columns:
            print(f"  - {col[1]}: {col[2]}, notnull={col[3]}")

    except Exception as e:
        print(f"修复失败: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    fix_student_classes_table()
    print("\n请重启后端服务: python main.py")