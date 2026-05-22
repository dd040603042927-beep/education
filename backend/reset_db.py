import sqlite3
import os

def reset_database():
    """清空所有表中的数据"""
    db_path = "data/education.db"

    if not os.path.exists(db_path):
        print(f"数据库文件不存在: {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    try:
        # 开启事务
        cursor.execute("BEGIN TRANSACTION")

        # 清空所有表的数据（按依赖顺序）
        cursor.execute("DELETE FROM class_roster")
        cursor.execute("DELETE FROM student_classes")  # 添加：清空学生班级关联表
        cursor.execute("DELETE FROM classes")
        cursor.execute("DELETE FROM sessions")
        cursor.execute("DELETE FROM users")

        # 重置自增ID
        cursor.execute("DELETE FROM sqlite_sequence")

        conn.commit()
        print("✅ 所有数据已清空！")
        print("  - users 表已清空")
        print("  - classes 表已清空")
        print("  - class_roster 表已清空")
        print("  - student_classes 表已清空")  # 更新提示信息
        print("  - sessions 表已清空")

    except Exception as e:
        conn.rollback()
        print(f"❌ 清空数据失败: {str(e)}")
    finally:
        conn.close()

def init_test_data():
    """初始化测试数据"""
    db_path = "data/education.db"
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    try:
        cursor.execute("BEGIN TRANSACTION")

        # 检查是否已有用户
        cursor.execute("SELECT COUNT(*) FROM users")
        count = cursor.fetchone()[0]

        if count > 0:
            print(f"⚠️ 数据库中已有 {count} 个用户，跳过测试数据初始化")
            conn.close()
            return

        # 创建老师
        cursor.execute("""
            INSERT INTO users (username, password, role, real_name, created_at)
            VALUES (?, ?, ?, ?, datetime('now'))
        """, ("黄豆老师", "111", "teacher", "黄豆"))

        # 创建学生
        cursor.execute("""
            INSERT INTO users (username, password, role, real_name, created_at)
            VALUES (?, ?, ?, ?, datetime('now'))
        """, ("绿豆", "111", "student", "绿豆"))

        conn.commit()
        print("✅ 测试数据初始化完成！")
        print("  - 老师账号: 黄豆老师 / 111")
        print("  - 学生账号: 绿豆 / 111")

    except Exception as e:
        conn.rollback()
        print(f"❌ 初始化测试数据失败: {str(e)}")
    finally:
        conn.close()

def show_current_data():
    """显示当前数据库中的数据"""
    db_path = "data/education.db"

    if not os.path.exists(db_path):
        print(f"数据库文件不存在: {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    print("\n" + "=" * 60)
    print("当前数据库中的数据")
    print("=" * 60)

    # 显示用户
    cursor.execute("SELECT id, username, role, real_name FROM users")
    users = cursor.fetchall()
    print(f"\n📋 users 表 ({len(users)} 条记录):")
    for user in users:
        print(f"  ID: {user[0]}, 用户名: {user[1]}, 角色: {user[2]}, 姓名: {user[3]}")

    # 显示班级
    cursor.execute("SELECT id, name, teacher_id, class_code, subject FROM classes")
    classes = cursor.fetchall()
    print(f"\n📚 classes 表 ({len(classes)} 条记录):")
    for cls in classes:
        print(f"  ID: {cls[0]}, 名称: {cls[1]}, 教师ID: {cls[2]}, 班级码: {cls[3]}, 科目: {cls[4]}")

    # 显示预录入学生名单
    cursor.execute("SELECT id, class_id, student_name, student_number, is_verified FROM class_roster")
    rosters = cursor.fetchall()
    print(f"\n📝 class_roster 表 ({len(rosters)} 条记录):")
    for roster in rosters:
        status = "已验证" if roster[4] == 1 else "待验证"
        print(f"  ID: {roster[0]}, 班级ID: {roster[1]}, 姓名: {roster[2]}, 学号: {roster[3]}, 状态: {status}")

    # 显示已加入班级的学生
    cursor.execute("SELECT id, student_id, class_id, student_name, student_number, is_active FROM student_classes")
    students = cursor.fetchall()
    print(f"\n👨‍🎓 student_classes 表 ({len(students)} 条记录):")
    for student in students:
        active = "活跃" if student[5] == 1 else "已移除"
        print(f"  ID: {student[0]}, 学生ID: {student[1]}, 班级ID: {student[2]}, 姓名: {student[3]}, 学号: {student[4]}, 状态: {active}")

    # 显示会话
    cursor.execute("SELECT id, user_id, token, expires_at FROM sessions")
    sessions = cursor.fetchall()
    print(f"\n🔐 sessions 表 ({len(sessions)} 条记录):")
    for session in sessions:
        print(f"  ID: {session[0]}, 用户ID: {session[1]}, Token: {session[2][:20]}..., 过期时间: {session[3]}")

    conn.close()

if __name__ == "__main__":
    print("=" * 50)
    print("数据库重置工具")
    print("=" * 50)

    # 先显示当前数据
    show_current_data()

    print("\n" + "=" * 50)
    confirm = input("⚠️ 确定要清空所有数据吗？(yes/no): ")

    if confirm.lower() != 'yes':
        print("操作已取消")
        exit()

    reset_database()

    print("\n是否要初始化测试数据？(y/n): ", end="")
    choice = input().strip().lower()
    if choice == 'y':
        init_test_data()

    print("\n" + "=" * 50)
    print("操作完成后的数据库状态")
    show_current_data()