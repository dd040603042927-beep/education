from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
import sqlite3
import secrets
import pandas as pd
import io
import time
from contextlib import contextmanager
from functools import wraps
from datetime import datetime, timedelta
from typing import Optional, List
import os

app = FastAPI()

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# 数据库路径 - 相对于当前文件位置
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(CURRENT_DIR)
DATA_DIR = os.path.join(BACKEND_DIR, 'data')
os.makedirs(DATA_DIR, exist_ok=True)
DB_PATH = os.path.join(DATA_DIR, "education.db")

# ========== 数据库配置 - 解决锁定问题 ==========
def get_db_connection():
    """获取数据库连接，配置超时和检查线程"""
    conn = sqlite3.connect(
        DB_PATH,
        timeout=30.0,  # 等待锁的超时时间（秒）
        check_same_thread=False,  # 允许不同线程使用
        isolation_level=None  # 自动提交模式
    )
    conn.execute("PRAGMA journal_mode=WAL")  # 使用 WAL 模式，提高并发性能
    conn.execute("PRAGMA synchronous=NORMAL")  # 平衡性能和安全
    conn.execute("PRAGMA cache_size=-64000")  # 64MB 缓存
    conn.row_factory = sqlite3.Row
    return conn

@contextmanager
def get_db_cursor():
    """获取数据库游标的上下文管理器，自动处理事务"""
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        yield cursor
        conn.commit()
    except Exception as e:
        if conn:
            conn.rollback()
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

def retry_on_locked(max_retries=3, delay=0.5):
    """数据库锁定重试装饰器"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            last_exception = None
            for attempt in range(max_retries):
                try:
                    return await func(*args, **kwargs)
                except Exception as e:
                    last_exception = e
                    if "database is locked" in str(e) and attempt < max_retries - 1:
                        print(f"数据库被锁定，重试 {attempt + 1}/{max_retries}...")
                        time.sleep(delay * (attempt + 1))
                        continue
                    raise e
            raise last_exception
        return wrapper
    return decorator

def init_db():
    """初始化数据库 - 使用 WAL 模式"""
    conn = sqlite3.connect(DB_PATH, timeout=30.0)
    cursor = conn.cursor()

    # 启用 WAL 模式
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.execute("PRAGMA synchronous=NORMAL")

    # 检查是否已有表
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
    table_exists = cursor.fetchone()

    if table_exists:
        # 表已存在，只显示统计信息，不删除数据
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM classes")
        class_count = cursor.fetchone()[0]
        print(f"📂 检测到已有数据库，包含 {user_count} 个用户，{class_count} 个班级")
        print(f"   数据库位置: {DB_PATH}")
        conn.close()
        return

    print("📂 数据库表不存在，正在创建新表...")

    # 创建用户表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            real_name TEXT,
            student_id TEXT,
            class_name TEXT,
            subject TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # 创建会话表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT UNIQUE NOT NULL,
            expires_at TIMESTAMP NOT NULL
        )
    """)

    # 创建班级表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS classes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            teacher_id INTEGER NOT NULL,
            class_code TEXT UNIQUE NOT NULL,
            subject TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (teacher_id) REFERENCES users(id),
            UNIQUE(name, teacher_id)
        )
    """)

    # 创建学生班级关联表
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS student_classes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            class_id INTEGER NOT NULL,
            student_name TEXT NOT NULL,
            student_number TEXT NOT NULL,
            joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            is_active INTEGER DEFAULT 1,
            FOREIGN KEY (student_id) REFERENCES users(id),
            FOREIGN KEY (class_id) REFERENCES classes(id),
            UNIQUE(student_id, class_id)
        )
    """)

    # 创建老师预录入学生名单表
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
    print(f"✅ 数据库初始化完成！数据库位置: {DB_PATH}")
    print("✅ 表结构创建成功，可以开始注册用户")

# 启动时初始化（只在表不存在时创建，不删除数据）
init_db()

# ========== Pydantic模型 ==========
class RegisterRequest(BaseModel):
    username: str
    password: str
    role: str
    real_name: str = ""

class LoginRequest(BaseModel):
    username: str
    password: str

class UpdateStudentInfoRequest(BaseModel):
    real_name: Optional[str] = None
    student_id: Optional[str] = None
    class_name: Optional[str] = None

class UpdateTeacherInfoRequest(BaseModel):
    real_name: Optional[str] = None
    subject: Optional[str] = None

class CreateClassRequest(BaseModel):
    name: str
    subject: str

class VerifyJoinClassRequest(BaseModel):
    student_name: str
    student_number: str
    class_name: str

class AddStudentRequest(BaseModel):
    student_name: str
    student_number: str

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

# ========== 辅助函数 ==========
def generate_token():
    return secrets.token_urlsafe(32)

def get_current_user_id(token: str) -> Optional[int]:
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            SELECT user_id FROM sessions
            WHERE token = ? AND expires_at > ?
        """, (token, datetime.now()))
        result = cursor.fetchone()
        return result[0] if result else None
    finally:
        conn.close()

def get_user_role(user_id: int) -> Optional[str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT role FROM users WHERE id = ?", (user_id,))
        result = cursor.fetchone()
        return result[0] if result else None
    finally:
        conn.close()

def get_user_by_id(user_id: int) -> Optional[dict]:
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, username, role, real_name, student_id, class_name, subject FROM users WHERE id = ?", (user_id,))
        result = cursor.fetchone()
        if result:
            return {
                "id": result[0],
                "username": result[1],
                "role": result[2],
                "real_name": result[3],
                "student_id": result[4],
                "class_name": result[5],
                "subject": result[6]
            }
        return None
    finally:
        conn.close()

# ========== 新增：清空所有数据的API（管理员功能） ==========
@app.post("/api/admin/clear-all-data")
@retry_on_locked(max_retries=3, delay=0.5)
async def clear_all_data(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    清空所有用户和班级数据（谨慎使用！）
    需要管理员权限（第一个注册的用户自动成为管理员）
    """
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 检查是否是第一个用户（管理员）
            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]

            if user_count == 0:
                return {"success": False, "detail": "没有用户数据"}

            cursor.execute("SELECT id FROM users ORDER BY id ASC LIMIT 1")
            first_user = cursor.fetchone()

            if user_id != first_user[0]:
                return {"success": False, "detail": "只有管理员可以执行此操作"}

            # 清空所有数据（保留表结构）
            cursor.execute("DELETE FROM class_roster")
            cursor.execute("DELETE FROM student_classes")
            cursor.execute("DELETE FROM classes")
            cursor.execute("DELETE FROM sessions")
            cursor.execute("DELETE FROM users")

            # 重置自增ID
            cursor.execute("DELETE FROM sqlite_sequence")

            conn.commit()

            return {"success": True, "message": "所有用户和班级数据已清空"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# ========== 原有API路由 ==========

@app.get("/")
async def root():
    return {"message": "教育智能体平台 API", "status": "ok"}

@app.post("/api/register")
@retry_on_locked(max_retries=3, delay=0.5)
async def register(request: RegisterRequest):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("SELECT id FROM users WHERE username = ?", (request.username,))
            if cursor.fetchone():
                return {"success": False, "detail": "用户名已存在"}

            cursor.execute("""
                INSERT INTO users (username, password, role, real_name)
                VALUES (?, ?, ?, ?)
            """, (request.username, request.password, request.role, request.real_name))
            conn.commit()
            return {"success": True, "message": "注册成功"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.post("/api/login")
@retry_on_locked(max_retries=3, delay=0.5)
async def login(request: LoginRequest):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("""
                SELECT id, username, role, real_name, student_id, class_name, subject
                FROM users
                WHERE username = ? AND password = ?
            """, (request.username, request.password))

            user = cursor.fetchone()

            if not user:
                return {"success": False, "detail": "用户名或密码错误"}

            token = generate_token()
            expires_at = datetime.now() + timedelta(days=7)

            cursor.execute("DELETE FROM sessions WHERE user_id = ?", (user[0],))
            cursor.execute("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)",
                          (user[0], token, expires_at))
            conn.commit()

            return {
                "success": True,
                "token": token,
                "user": {
                    "id": user[0],
                    "username": user[1],
                    "role": user[2],
                    "real_name": user[3] or user[1],
                    "student_id": user[4] or "",
                    "class_name": user[5] or "",
                    "subject": user[6] or ""
                }
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.post("/api/logout")
@retry_on_locked(max_retries=3, delay=0.5)
async def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
            return {"success": True}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.get("/api/me")
@retry_on_locked(max_retries=3, delay=0.5)
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("""
                SELECT u.id, u.username, u.role, u.real_name, u.student_id, u.class_name, u.subject
                FROM users u
                JOIN sessions s ON u.id = s.user_id
                WHERE s.token = ? AND s.expires_at > ?
            """, (token, datetime.now()))
            user = cursor.fetchone()

            if not user:
                return {"success": False, "detail": "无效token"}

            return {
                "success": True,
                "id": user[0],
                "username": user[1],
                "role": user[2],
                "real_name": user[3] or user[1],
                "student_id": user[4] or "",
                "class_name": user[5] or "",
                "subject": user[6] or ""
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.put("/api/student/info")
@retry_on_locked(max_retries=3, delay=0.5)
async def update_student_info(request: UpdateStudentInfoRequest, credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("SELECT user_id FROM sessions WHERE token = ?", (token,))
            result = cursor.fetchone()
            if not result:
                return {"success": False, "detail": "无效token"}
            user_id = result[0]

            if request.real_name:
                cursor.execute("UPDATE users SET real_name = ? WHERE id = ?", (request.real_name, user_id))
            if request.student_id:
                cursor.execute("UPDATE users SET student_id = ? WHERE id = ?", (request.student_id, user_id))
            if request.class_name:
                cursor.execute("UPDATE users SET class_name = ? WHERE id = ?", (request.class_name, user_id))

            conn.commit()
            return {"success": True, "message": "更新成功"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.put("/api/teacher/info")
@retry_on_locked(max_retries=3, delay=0.5)
async def update_teacher_info(request: UpdateTeacherInfoRequest, credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("SELECT user_id FROM sessions WHERE token = ?", (token,))
            result = cursor.fetchone()
            if not result:
                return {"success": False, "detail": "无效token"}
            user_id = result[0]

            if request.real_name:
                cursor.execute("UPDATE users SET real_name = ? WHERE id = ?", (request.real_name, user_id))
            if request.subject:
                cursor.execute("UPDATE users SET subject = ? WHERE id = ?", (request.subject, user_id))

            conn.commit()
            return {"success": True, "message": "更新成功"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# ========== 班级管理API ==========

@app.post("/api/teacher/class/create")
@retry_on_locked(max_retries=3, delay=0.5)
async def create_class(request: CreateClassRequest, credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "teacher":
            return {"success": False, "detail": "只有老师可以创建班级"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 检查该老师是否已有同名班级
            cursor.execute("SELECT id FROM classes WHERE name = ? AND teacher_id = ?", (request.name, user_id))
            if cursor.fetchone():
                return {"success": False, "detail": "班级名称已存在"}

            class_code = secrets.token_hex(3).upper()

            cursor.execute("""
                INSERT INTO classes (name, teacher_id, class_code, subject)
                VALUES (?, ?, ?, ?)
            """, (request.name, user_id, class_code, request.subject))
            conn.commit()

            class_id = cursor.lastrowid

            return {
                "success": True,
                "message": f"班级 '{request.name}' 创建成功",
                "class_id": class_id,
                "class_code": class_code,
                "class_name": request.name
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# 修复：使用正确的路由 /api/teacher/class/my-classes
@app.get("/api/teacher/class/my-classes")
@retry_on_locked(max_retries=3, delay=0.5)
async def get_my_classes(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "teacher":
            return {"success": False, "detail": "只有老师可以查看"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 获取老师创建的所有班级
            cursor.execute("""
                SELECT c.id, c.name, c.subject, c.class_code, c.created_at
                FROM classes c
                WHERE c.teacher_id = ?
                ORDER BY c.created_at DESC
            """, (user_id,))
            classes = cursor.fetchall()

            result = []
            for cls in classes:
                # 获取学生数量
                cursor.execute("""
                    SELECT COUNT(*) FROM student_classes
                    WHERE class_id = ? AND is_active = 1
                """, (cls[0],))
                student_count = cursor.fetchone()[0]

                result.append({
                    "id": cls[0],
                    "name": cls[1],
                    "subject": cls[2],
                    "class_code": cls[3],
                    "created_at": cls[4],
                    "student_count": student_count
                })

            print(f"老师 {user_id} 的班级列表: {len(result)} 个班级")
            return {"success": True, "classes": result}
        finally:
            conn.close()
    except Exception as e:
        print(f"获取班级列表失败: {str(e)}")
        return {"success": False, "detail": str(e)}

@app.post("/api/teacher/class/add-student/{class_id}")
@retry_on_locked(max_retries=3, delay=0.5)
async def add_student_to_roster(
    class_id: int,
    request: AddStudentRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "teacher":
            return {"success": False, "detail": "只有老师可以操作"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 验证班级属于当前老师
            cursor.execute("""
                SELECT id, name FROM classes
                WHERE id = ? AND teacher_id = ?
            """, (class_id, user_id))
            class_info = cursor.fetchone()
            if not class_info:
                return {"success": False, "detail": "班级不存在或无权限"}

            class_name = class_info[1]

            # 检查学生是否已在花名册中
            cursor.execute("""
                SELECT id FROM class_roster
                WHERE class_id = ? AND student_number = ?
            """, (class_id, request.student_number))
            existing = cursor.fetchone()

            if not existing:
                # 添加到花名册
                cursor.execute("""
                    INSERT INTO class_roster (class_id, student_name, student_number, is_verified)
                    VALUES (?, ?, ?, 1)
                """, (class_id, request.student_name, request.student_number))

            # 检查是否已在 student_classes 中
            cursor.execute("""
                SELECT id FROM student_classes
                WHERE class_id = ? AND student_number = ? AND is_active = 1
            """, (class_id, request.student_number))
            existing_student = cursor.fetchone()

            if not existing_student:
                # 查找学生用户
                cursor.execute("SELECT id FROM users WHERE username = ? AND role = 'student'", (request.student_number,))
                student_user = cursor.fetchone()

                cursor.execute("""
                    INSERT INTO student_classes (student_id, class_id, student_name, student_number, is_active)
                    VALUES (?, ?, ?, ?, 1)
                """, (student_user[0] if student_user else None, class_id, request.student_name, request.student_number))

            conn.commit()

            return {
                "success": True,
                "message": f"学生 {request.student_name} ({request.student_number}) 已添加到班级 {class_name}",
                "class_name": class_name
            }
        finally:
            conn.close()
    except Exception as e:
        print(f"添加学生失败: {str(e)}")
        return {"success": False, "detail": str(e)}

# 批量导入学生
@app.post("/api/teacher/class/import-students/{class_id}")
@retry_on_locked(max_retries=3, delay=0.5)
async def import_students_batch(
    class_id: int,
    students: List[AddStudentRequest],
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "teacher":
            return {"success": False, "detail": "只有老师可以操作"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("""
                SELECT id FROM classes
                WHERE id = ? AND teacher_id = ?
            """, (class_id, user_id))
            if not cursor.fetchone():
                return {"success": False, "detail": "班级不存在或无权限"}

            success_count = 0
            for student in students:
                try:
                    cursor.execute("""
                        INSERT OR REPLACE INTO class_roster (class_id, student_name, student_number, is_verified)
                        VALUES (?, ?, ?, 1)
                    """, (class_id, student.student_name, student.student_number))

                    # 查找学生用户
                    cursor.execute("SELECT id FROM users WHERE username = ? AND role = 'student'", (student.student_number,))
                    student_user = cursor.fetchone()

                    cursor.execute("""
                        INSERT OR IGNORE INTO student_classes (student_id, class_id, student_name, student_number, is_active)
                        VALUES (?, ?, ?, ?, 1)
                    """, (student_user[0] if student_user else None, class_id, student.student_name, student.student_number))
                    success_count += 1
                except Exception as e:
                    print(f"导入学生失败: {e}")

            conn.commit()

            return {
                "success": True,
                "message": f"成功导入 {success_count} 名学生",
                "count": success_count
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.get("/api/teacher/class/students/{class_id}")
@retry_on_locked(max_retries=3, delay=0.5)
async def get_class_students(class_id: int, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """获取已加入班级的学生列表"""
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            if role == "teacher":
                cursor.execute("""
                    SELECT id, name FROM classes
                    WHERE id = ? AND teacher_id = ?
                """, (class_id, user_id))
                class_info = cursor.fetchone()
                if not class_info:
                    return {"success": False, "detail": "无权限查看"}
                class_name = class_info[1]
            else:
                cursor.execute("SELECT name FROM classes WHERE id = ?", (class_id,))
                class_info = cursor.fetchone()
                class_name = class_info[0] if class_info else "未知班级"

            cursor.execute("""
                SELECT id, student_name, student_number, joined_at
                FROM student_classes
                WHERE class_id = ? AND is_active = 1
            """, (class_id,))
            students = cursor.fetchall()

            return {
                "success": True,
                "class_id": class_id,
                "class_name": class_name,
                "students": [{
                    "id": s[0],
                    "name": s[1],
                    "student_id": s[2],
                    "joined_at": s[3]
                } for s in students]
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.delete("/api/teacher/class/student/{class_id}/{student_id}")
@retry_on_locked(max_retries=3, delay=0.5)
async def remove_student(
    class_id: int,
    student_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """从班级移除学生"""
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "teacher":
            return {"success": False, "detail": "只有老师可以操作"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("""
                SELECT id FROM classes
                WHERE id = ? AND teacher_id = ?
            """, (class_id, user_id))
            if not cursor.fetchone():
                return {"success": False, "detail": "班级不存在或无权限"}

            cursor.execute("""
                UPDATE student_classes SET is_active = 0
                WHERE id = ? AND class_id = ?
            """, (student_id, class_id))

            conn.commit()

            return {"success": True, "message": "学生已从班级移除"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.delete("/api/teacher/class/class/{class_id}")
@retry_on_locked(max_retries=3, delay=0.5)
async def delete_class(class_id: int, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """删除班级"""
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "teacher":
            return {"success": False, "detail": "只有老师可以操作"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("""
                SELECT name FROM classes
                WHERE id = ? AND teacher_id = ?
            """, (class_id, user_id))
            class_info = cursor.fetchone()
            if not class_info:
                return {"success": False, "detail": "班级不存在或无权限"}

            class_name = class_info[0]

            # 删除关联数据
            cursor.execute("DELETE FROM class_roster WHERE class_id = ?", (class_id,))
            cursor.execute("DELETE FROM student_classes WHERE class_id = ?", (class_id,))
            cursor.execute("DELETE FROM classes WHERE id = ?", (class_id,))

            conn.commit()

            return {"success": True, "message": f"班级 '{class_name}' 已删除"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# ========== 学生验证加入班级API ==========

@app.post("/api/student/verify-join-class")
@retry_on_locked(max_retries=3, delay=0.5)
async def verify_and_join_class(
    request: VerifyJoinClassRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    学生验证并加入班级
    验证逻辑：班级是否存在 + 学生信息是否在老师预录入的名单中
    """
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "student":
            return {"success": False, "detail": "只有学生可以加入班级"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 1. 检查班级是否存在
            cursor.execute("""
                SELECT c.id, c.name, c.teacher_id, c.subject, u.real_name as teacher_name
                FROM classes c
                JOIN users u ON c.teacher_id = u.id
                WHERE c.name = ?
            """, (request.class_name,))
            class_info = cursor.fetchone()

            if not class_info:
                return {
                    "success": False,
                    "message": f"班级 '{request.class_name}' 不存在，请确认班级名称是否正确"
                }

            class_id = class_info[0]
            teacher_name = class_info[4]

            # 2. 检查学生是否已经加入过这个班级
            cursor.execute("""
                SELECT id FROM student_classes
                WHERE student_id = ? AND class_id = ? AND is_active = 1
            """, (user_id, class_id))
            if cursor.fetchone():
                return {
                    "success": False,
                    "message": "您已经加入过这个班级了"
                }

            # 3. 验证学生信息是否在预录入名单中
            cursor.execute("""
                SELECT student_name, student_number, is_verified
                FROM class_roster
                WHERE class_id = ? AND student_number = ?
            """, (class_id, request.student_number))
            roster_entry = cursor.fetchone()

            if not roster_entry:
                return {
                    "success": False,
                    "message": f"学号 {request.student_number} 不在班级 '{request.class_name}' 的学生名单中，请联系老师确认"
                }

            roster_name, roster_number, is_verified = roster_entry

            # 验证姓名是否匹配
            if roster_name != request.student_name:
                return {
                    "success": False,
                    "message": f"姓名与学号不匹配，该学号对应的学生是 '{roster_name}'"
                }

            # 4. 所有验证通过，添加学生到班级
            cursor.execute("""
                INSERT INTO student_classes (student_id, class_id, student_name, student_number)
                VALUES (?, ?, ?, ?)
            """, (user_id, class_id, request.student_name, request.student_number))

            # 同时更新 users 表中的信息
            cursor.execute("""
                UPDATE users
                SET class_name = ?, student_id = ?, real_name = ?
                WHERE id = ?
            """, (request.class_name, request.student_number, request.student_name, user_id))

            conn.commit()

            return {
                "success": True,
                "message": f"验证成功！欢迎 {request.student_name} 加入 '{request.class_name}'",
                "class_id": class_id,
                "teacher_name": teacher_name,
                "student_number": request.student_number
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.get("/api/student/check-class-status")
@retry_on_locked(max_retries=3, delay=0.5)
async def check_student_class_status(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """检查学生当前的班级状态"""
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        role = get_user_role(user_id)
        if role != "student":
            return {"success": False, "detail": "只有学生可以查看"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("""
                SELECT sc.class_id, c.name, c.subject, sc.student_name, sc.student_number, sc.joined_at
                FROM student_classes sc
                JOIN classes c ON sc.class_id = c.id
                WHERE sc.student_id = ? AND sc.is_active = 1
            """, (user_id,))
            result = cursor.fetchone()

            if result:
                return {
                    "success": True,
                    "in_class": True,
                    "class_id": result[0],
                    "class_name": result[1],
                    "subject": result[2],
                    "student_name": result[3],
                    "student_number": result[4],
                    "joined_at": result[5]
                }
            else:
                return {
                    "success": True,
                    "in_class": False,
                    "message": "暂未加入任何班级"
                }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# ========== 修改密码API ==========
@app.post("/api/change-password")
@retry_on_locked(max_retries=3, delay=0.5)
async def change_password(
    request: ChangePasswordRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """修改用户密码"""
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 验证旧密码
            cursor.execute(
                "SELECT id FROM users WHERE id = ? AND password = ?",
                (user_id, request.old_password)
            )
            if not cursor.fetchone():
                return {"success": False, "detail": "当前密码错误"}

            # 检查新密码长度
            if len(request.new_password) < 6:
                return {"success": False, "detail": "新密码长度不能少于6位"}

            # 更新密码
            cursor.execute(
                "UPDATE users SET password = ? WHERE id = ?",
                (request.new_password, user_id)
            )

            # 删除该用户的所有会话（强制重新登录）
            cursor.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))

            conn.commit()

            return {"success": True, "message": "密码修改成功，请重新登录"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# ========== 删除账号API ==========
@app.delete("/api/delete-account")
@retry_on_locked(max_retries=3, delay=0.5)
async def delete_account(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """永久删除当前用户账号及其所有关联数据"""
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 获取用户角色
            cursor.execute("SELECT role FROM users WHERE id = ?", (user_id,))
            user_role = cursor.fetchone()

            if not user_role:
                return {"success": False, "detail": "用户不存在"}

            role = user_role[0]

            # 1. 删除用户的会话记录
            cursor.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))

            # 2. 如果是学生，删除学生班级关联
            if role == "student":
                cursor.execute("DELETE FROM student_classes WHERE student_id = ?", (user_id,))

            # 3. 如果是老师，删除老师创建的班级及相关数据
            if role == "teacher":
                # 获取老师创建的所有班级ID
                cursor.execute("SELECT id FROM classes WHERE teacher_id = ?", (user_id,))
                class_ids = cursor.fetchall()

                for class_id_tuple in class_ids:
                    class_id = class_id_tuple[0]
                    # 删除班级花名册
                    cursor.execute("DELETE FROM class_roster WHERE class_id = ?", (class_id,))
                    # 删除学生班级关联
                    cursor.execute("DELETE FROM student_classes WHERE class_id = ?", (class_id,))
                    # 删除班级
                    cursor.execute("DELETE FROM classes WHERE id = ?", (class_id,))

            # 4. 删除用户本身
            cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))

            conn.commit()

            # 获取删除后的用户数量
            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]

            print(f"✅ 用户ID {user_id} (角色: {role}) 已永久删除，剩余用户数: {user_count}")

            return {
                "success": True,
                "message": "账号已永久删除，所有相关数据已被清空"
            }
        finally:
            conn.close()
    except Exception as e:
        print(f"删除账号失败: {e}")
        return {"success": False, "detail": str(e)}

if __name__ == "__main__":
    import uvicorn
    print("=" * 50)
    print("🚀 启动教育智能体平台后端服务")
    print(f"📁 数据库路径: {DB_PATH}")
    print(f"🌐 服务地址: http://127.0.0.1:8866")
    print(f"📋 API文档: http://127.0.0.1:8866/docs")
    print("=" * 50)
    uvicorn.run(app, host="0.0.0.0", port=8866)