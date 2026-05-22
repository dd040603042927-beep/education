import sqlite3
import os

def check_database():
    """检查数据库中的数据"""
    db_path = "data/education.db"

    if not os.path.exists(db_path):
        print(f"数据库文件不存在: {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    print("=" * 70)
    print("数据库数据检查")
    print("=" * 70)

    # 检查 users 表
    print("\n📋 users 表 (用户信息):")
    print("-" * 70)
    cursor.execute("SELECT id, username, role, real_name, created_at FROM users")
    users = cursor.fetchall()
    if users:
        for user in users:
            print(f"  ID: {user[0]}, 用户名: {user[1]}, 角色: {user[2]}, 姓名: {user[3]}, 创建时间: {user[4]}")
    else:
        print("  暂无数据")

    # 检查 classes 表
    print("\n📚 classes 表 (班级信息):")
    print("-" * 70)
    cursor.execute("SELECT id, name, teacher_id, class_code, subject, created_at FROM classes")
    classes = cursor.fetchall()
    if classes:
        for cls in classes:
            print(f"  ID: {cls[0]}, 班级名: {cls[1]}, 教师ID: {cls[2]}, 班级码: {cls[3]}, 科目: {cls[4]}, 创建时间: {cls[5]}")
    else:
        print("  暂无数据")

    # 检查 class_roster 表
    print("\n📝 class_roster 表 (班级学生名单):")
    print("-" * 70)
    cursor.execute("SELECT id, class_id, student_name, student_number, is_verified, created_at FROM class_roster")
    rosters = cursor.fetchall()
    if rosters:
        for roster in rosters:
            verify_status = "已验证" if roster[4] == 1 else "待验证"
            print(f"  ID: {roster[0]}, 班级ID: {roster[1]}, 学生名: {roster[2]}, 学号: {roster[3]}, 状态: {verify_status}, 添加时间: {roster[5]}")
    else:
        print("  暂无数据")

    print("\n" + "=" * 70)

    conn.close()

if __name__ == "__main__":
    check_database()