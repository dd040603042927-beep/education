# backend/init_db.py
import os
import sys
from pathlib import Path

# 添加项目根目录到 Python 路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import engine, Base, DATA_DIR
from app.models import user, class_
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session


def init_database():
    """初始化数据库，创建所有表并清空旧数据"""

    print(f"数据目录: {DATA_DIR}")
    db_path = os.path.join(DATA_DIR, 'education.db')
    print(f"数据库文件将保存在: {db_path}")

    # 确保 data 目录存在
    os.makedirs(DATA_DIR, exist_ok=True)

    # 如果数据库文件已存在，先删除它（完全清空所有数据）
    if os.path.exists(db_path):
        print(f"检测到已有数据库文件，正在删除: {db_path}")
        os.remove(db_path)
        print("✅ 旧数据库已删除，所有用户和班级数据将被清空")

    # 创建所有表（全新创建，无任何数据）
    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)
    existing_tables = inspector.get_table_names()
    print(f"已创建的表: {existing_tables}")

    # 检查并添加缺失的字段
    with engine.connect() as conn:
        # 检查 classes 表是否有 subject 字段
        if 'classes' in existing_tables:
            columns = [col['name'] for col in inspector.get_columns('classes')]
            if 'subject' not in columns:
                print("添加 subject 字段到 classes 表...")
                conn.execute(text("ALTER TABLE classes ADD COLUMN subject TEXT"))
                conn.commit()

        # 检查 users 表是否有必要字段
        if 'users' in existing_tables:
            columns = [col['name'] for col in inspector.get_columns('users')]
            if 'class_name' not in columns:
                print("添加 class_name 字段到 users 表...")
                conn.execute(text("ALTER TABLE users ADD COLUMN class_name TEXT"))
                conn.commit()
            if 'student_id' not in columns:
                print("添加 student_id 字段到 users 表...")
                conn.execute(text("ALTER TABLE users ADD COLUMN student_id TEXT"))
                conn.commit()

    print("✅ 数据库初始化完成（所有旧数据已清空）")


def clear_all_data():
    """清空所有用户和班级数据"""
    from app.models.user import User
    from app.models.class_ import Class, ClassRoster, StudentClass
    from sqlalchemy.orm import Session

    with Session(engine) as db:
        try:
            # 按顺序删除数据（考虑外键约束）
            print("正在清空班级花名册...")
            db.query(ClassRoster).delete()

            print("正在清空学生班级关联...")
            db.query(StudentClass).delete()

            print("正在清空班级信息...")
            db.query(Class).delete()

            print("正在清空用户会话...")
            from app.models.user import Session as UserSession
            db.query(UserSession).delete()

            print("正在清空用户信息...")
            db.query(User).delete()

            db.commit()
            print("✅ 所有用户和班级数据已清空")
        except Exception as e:
            db.rollback()
            print(f"清空数据失败: {e}")
            raise


if __name__ == "__main__":
    # 先清空所有数据，再重新初始化数据库
    init_database()