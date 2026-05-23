from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
import sqlite3
import secrets
import pandas as pd
import io
import time
import openpyxl
from contextlib import contextmanager
from functools import wraps
from datetime import datetime, timedelta
from typing import Optional, List
import os
from fastapi.responses import StreamingResponse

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
        timeout=30.0,
        check_same_thread=False,
        isolation_level=None
    )
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA synchronous=NORMAL")
    conn.execute("PRAGMA cache_size=-64000")
    conn.row_factory = sqlite3.Row
    return conn

@contextmanager
def get_db_cursor():
    """获取数据库游标的上下文管理器"""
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
    """初始化数据库 - student_id 允许为 NULL"""
    conn = sqlite3.connect(DB_PATH, timeout=30.0)
    cursor = conn.cursor()
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.execute("PRAGMA synchronous=NORMAL")

    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
    table_exists = cursor.fetchone()

    if table_exists:
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM classes")
        class_count = cursor.fetchone()[0]
        print(f"📂 检测到已有数据库，包含 {user_count} 个用户，{class_count} 个班级")
        print(f"   数据库位置: {DB_PATH}")

        # 检查 student_classes 表结构是否需要修复
        cursor.execute("PRAGMA table_info(student_classes)")
        columns = cursor.fetchall()
        student_id_notnull = None
        for col in columns:
            if col[1] == 'student_id':
                student_id_notnull = col[3]
                break

        if student_id_notnull == 1:
            print("⚠️ 检测到 student_id 不允许为 NULL，正在修复...")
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

        conn.close()
        return

    print("📂 数据库表不存在，正在创建新表...")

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

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT UNIQUE NOT NULL,
            expires_at TIMESTAMP NOT NULL
        )
    """)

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

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS student_classes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER,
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
            cursor.execute("""
                SELECT c.id, c.name, c.subject, c.class_code, c.created_at
                FROM classes c
                WHERE c.teacher_id = ?
                ORDER BY c.created_at DESC
            """, (user_id,))
            classes = cursor.fetchall()

            result = []
            for cls in classes:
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

            return {"success": True, "classes": result}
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
                    "message": f"班级 '{request.class_name}' 不存在"
                }

            class_id = class_info[0]
            teacher_name = class_info[4]

            cursor.execute("""
                SELECT id FROM student_classes
                WHERE student_id = ? AND class_id = ? AND is_active = 1
            """, (user_id, class_id))
            if cursor.fetchone():
                return {"success": False, "message": "您已经加入过这个班级了"}

            cursor.execute("""
                SELECT student_name, student_number, is_verified
                FROM class_roster
                WHERE class_id = ? AND student_number = ?
            """, (class_id, request.student_number))
            roster_entry = cursor.fetchone()

            if not roster_entry:
                return {
                    "success": False,
                    "message": f"学号 {request.student_number} 不在班级学生名单中"
                }

            roster_name, roster_number, is_verified = roster_entry

            if roster_name != request.student_name:
                return {
                    "success": False,
                    "message": f"姓名与学号不匹配，该学号对应的学生是 '{roster_name}'"
                }

            cursor.execute("""
                INSERT INTO student_classes (student_id, class_id, student_name, student_number)
                VALUES (?, ?, ?, ?)
            """, (user_id, class_id, request.student_name, request.student_number))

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
                "teacher_name": teacher_name
            }
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

@app.get("/api/student/check-class-status")
@retry_on_locked(max_retries=3, delay=0.5)
async def check_student_class_status(credentials: HTTPAuthorizationCredentials = Depends(security)):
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
                return {"success": True, "in_class": False, "message": "暂未加入任何班级"}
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
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute(
                "SELECT id FROM users WHERE id = ? AND password = ?",
                (user_id, request.old_password)
            )
            if not cursor.fetchone():
                return {"success": False, "detail": "当前密码错误"}

            if len(request.new_password) < 6:
                return {"success": False, "detail": "新密码长度不能少于6位"}

            cursor.execute(
                "UPDATE users SET password = ? WHERE id = ?",
                (request.new_password, user_id)
            )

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
    try:
        token = credentials.credentials
        user_id = get_current_user_id(token)

        if not user_id:
            return {"success": False, "detail": "无效token"}

        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("SELECT role FROM users WHERE id = ?", (user_id,))
            user_role = cursor.fetchone()

            if not user_role:
                return {"success": False, "detail": "用户不存在"}

            role = user_role[0]

            cursor.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))

            if role == "student":
                cursor.execute("DELETE FROM student_classes WHERE student_id = ?", (user_id,))

            if role == "teacher":
                cursor.execute("SELECT id FROM classes WHERE teacher_id = ?", (user_id,))
                class_ids = cursor.fetchall()

                for class_id_tuple in class_ids:
                    class_id = class_id_tuple[0]
                    cursor.execute("DELETE FROM class_roster WHERE class_id = ?", (class_id,))
                    cursor.execute("DELETE FROM student_classes WHERE class_id = ?", (class_id,))
                    cursor.execute("DELETE FROM classes WHERE id = ?", (class_id,))

            cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))

            conn.commit()

            return {"success": True, "message": "账号已永久删除"}
        finally:
            conn.close()
    except Exception as e:
        return {"success": False, "detail": str(e)}

# ========== Excel导入学生API（带班级号验证）==========
@app.post("/api/teacher/class/import-students-excel/{class_id}")
@retry_on_locked(max_retries=3, delay=0.5)
async def import_students_from_excel(
    class_id: int,
    file: UploadFile = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """从Excel文件批量导入学生 - 需要验证班级号"""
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
            # 获取班级信息（包含 class_code）
            cursor.execute("""
                SELECT id, name, class_code FROM classes
                WHERE id = ? AND teacher_id = ?
            """, (class_id, user_id))
            class_info = cursor.fetchone()

            if not class_info:
                return {"success": False, "detail": "班级不存在或无权限"}

            class_name = class_info[1]
            class_code_from_db = class_info[2]  # 数据库中的班级码

            # 验证文件类型
            if not file.filename.endswith(('.xlsx', '.xls')):
                return {"success": False, "detail": "只支持Excel文件（.xlsx或.xls）"}

            # 读取Excel文件
            contents = await file.read()
            try:
                workbook = openpyxl.load_workbook(io.BytesIO(contents))
                sheet = workbook.active
            except Exception as e:
                return {"success": False, "detail": f"Excel文件读取失败: {str(e)}"}

            # 检查表头
            first_row = [cell.value for cell in sheet[1]]
            print(f"Excel表头: {first_row}")

            # 查找各列索引
            class_code_col_idx = None  # 班级号列
            name_col_idx = None        # 姓名列
            student_id_col_idx = None  # 学号列

            for idx, cell_value in enumerate(first_row):
                if cell_value:
                    cell_str = str(cell_value).strip()
                    if cell_str in ['班级号', '班级码', 'class_code', 'ClassCode']:
                        class_code_col_idx = idx
                    if cell_str in ['姓名', '名字', 'Name', 'name']:
                        name_col_idx = idx
                    if cell_str in ['学号', '学籍号', 'StudentID', 'student_id', 'studentId']:
                        student_id_col_idx = idx

            # 默认按列位置
            if name_col_idx is None and len(first_row) >= 1:
                name_col_idx = 0
            if student_id_col_idx is None and len(first_row) >= 2:
                student_id_col_idx = 1

            if name_col_idx is None:
                return {"success": False, "detail": "Excel格式错误：未找到'姓名'列"}
            if student_id_col_idx is None:
                return {"success": False, "detail": "Excel格式错误：未找到'学号'列"}

            students_added = []
            errors = []

            # 从第二行开始读取
            for row_idx, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
                if row_idx > 1000:
                    errors.append("已达到最大导入数量限制（1000条）")
                    break

                # 获取各列数据
                excel_class_code = None
                name = None
                student_id = None

                if class_code_col_idx is not None and class_code_col_idx < len(row):
                    excel_class_code = row[class_code_col_idx]
                if name_col_idx < len(row):
                    name = row[name_col_idx]
                if student_id_col_idx < len(row):
                    student_id = row[student_id_col_idx]

                # 转换数据
                excel_class_code = str(excel_class_code).strip() if excel_class_code and str(excel_class_code) != 'None' else None
                name = str(name).strip() if name and str(name) != 'None' else None
                student_id = str(student_id).strip() if student_id and str(student_id) != 'None' else None

                # 验证姓名和学号
                if not name:
                    errors.append(f"第{row_idx}行：姓名为空")
                    continue
                if not student_id:
                    errors.append(f"第{row_idx}行：学号为空")
                    continue

                # ========== 班级号验证 ==========
                # 如果Excel中有班级号列，需要验证是否与当前班级的class_code一致
                if class_code_col_idx is not None:
                    if excel_class_code is None:
                        errors.append(f"第{row_idx}行：班级号为空，请填写正确的班级号（应为：{class_code_from_db}）")
                        continue
                    if excel_class_code.upper() != class_code_from_db:
                        errors.append(f"第{row_idx}行：班级号 '{excel_class_code}' 与当前班级码 '{class_code_from_db}' 不匹配")
                        continue

                # 检查学号是否已存在
                cursor.execute("""
                    SELECT id FROM student_classes
                    WHERE class_id = ? AND student_number = ? AND is_active = 1
                """, (class_id, student_id))
                if cursor.fetchone():
                    errors.append(f"第{row_idx}行：学号 {student_id} 已存在于当前班级")
                    continue

                # 查找学生用户（可能不存在，允许student_id为NULL）
                cursor.execute("SELECT id FROM users WHERE username = ? AND role = 'student'", (student_id,))
                student_user = cursor.fetchone()

                # 写入 student_classes（允许student_id为NULL）
                cursor.execute("""
                    INSERT INTO student_classes (student_id, class_id, student_name, student_number, is_active)
                    VALUES (?, ?, ?, ?, 1)
                """, (student_user[0] if student_user else None, class_id, name, student_id))

                # 写入 class_roster
                cursor.execute("""
                    INSERT OR REPLACE INTO class_roster (class_id, student_name, student_number, is_verified)
                    VALUES (?, ?, ?, 1)
                """, (class_id, name, student_id))

                students_added.append({"name": name, "student_id": student_id})

            conn.commit()

            return {
                "success": True,
                "class_id": class_id,
                "class_name": class_name,
                "class_code": class_code_from_db,
                "added_count": len(students_added),
                "students": students_added,
                "errors": errors,
                "message": f"成功导入 {len(students_added)} 名学生到班级 '{class_name}'" + (f"，失败 {len(errors)} 条" if errors else "")
            }
        finally:
            conn.close()
    except Exception as e:
        print(f"Excel导入失败: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"success": False, "detail": f"Excel导入失败: {str(e)}"}

# ========== 下载Excel模板API ==========
@app.get("/api/teacher/class/download-student-template")
async def download_student_template():
    """下载学生导入Excel模板 - 表头格式：班级号 | 班级 | 姓名 | 学号"""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "学生导入模板"

    ws['A1'] = "班级号"
    ws['B1'] = "班级"
    ws['C1'] = "姓名"
    ws['D1'] = "学号"

    ws['A2'] = "121CA1"
    ws['B2'] = "豆1班"
    ws['C2'] = "张三"
    ws['D2'] = "2024001"

    ws['A3'] = "121CA1"
    ws['B3'] = "豆1班"
    ws['C3'] = "李四"
    ws['D3'] = "2024002"

    ws['A4'] = "121CA2"
    ws['B4'] = "豆2班"
    ws['C4'] = "王五"
    ws['D4'] = "2024003"

    from openpyxl.styles import Font, Alignment, PatternFill, Border, Side

    # 表头样式
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=12)
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )

    for col in ['A', 'B', 'C', 'D']:
        cell = ws[f'{col}1']
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = thin_border

    # 设置示例数据样式
    for row in range(2, 5):
        for col in ['A', 'B', 'C', 'D']:
            cell = ws[f'{col}{row}']
            cell.alignment = Alignment(horizontal="center", vertical="center")
            cell.border = thin_border

    ws.column_dimensions['A'].width = 15
    ws.column_dimensions['B'].width = 15
    ws.column_dimensions['C'].width = 15
    ws.column_dimensions['D'].width = 15

    ws.row_dimensions[1].height = 25
    for row in range(2, 5):
        ws.row_dimensions[row].height = 20

    # 添加说明sheet
    wb.create_sheet("填写说明")
    instruction_sheet = wb["填写说明"]
    instruction_sheet['A1'] = "📋 学生导入模板填写说明"
    instruction_sheet['A2'] = "1. 班级号：必填！必须与班级的班级码完全一致"
    instruction_sheet['A3'] = "2. 班级：可选，班级名称"
    instruction_sheet['A4'] = "3. 姓名：必填，学生的真实姓名"
    instruction_sheet['A5'] = "4. 学号：必填，学生的唯一标识（不能重复）"
    instruction_sheet['A6'] = "5. 从第2行开始填写数据，请勿修改表头"
    instruction_sheet['A7'] = "6. 支持.xlsx和.xls格式"
    instruction_sheet['A8'] = "7. 班级号不匹配时会导入失败"

    instruction_sheet.column_dimensions['A'].width = 60
    for row in range(1, 9):
        instruction_sheet[f'A{row}'].font = Font(size=11)

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=student_import_template.xlsx"}
    )

if __name__ == "__main__":
    import uvicorn
    print("=" * 50)
    print("🚀 启动教育智能体平台后端服务")
    print(f"📁 数据库路径: {DB_PATH}")
    print(f"🌐 服务地址: http://127.0.0.1:8866")
    print(f"📋 API文档: http://127.0.0.1:8866/docs")
    print("=" * 50)
    uvicorn.run(app, host="0.0.0.0", port=8866)