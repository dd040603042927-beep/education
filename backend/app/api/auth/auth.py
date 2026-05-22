from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import Optional
import secrets
from ...core.database import get_db
from ...models.user import User, Session as SessionModel

router = APIRouter(prefix="/api/auth", tags=["认证"])
security = HTTPBearer()


def generate_token():
    return secrets.token_urlsafe(32)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """从token获取当前用户"""
    token = credentials.credentials

    session = db.query(SessionModel).filter(
        SessionModel.token == token,
        SessionModel.expires_at > datetime.utcnow()
    ).first()

    if not session:
        raise HTTPException(status_code=401, detail="无效或过期的token")

    user = db.query(User).filter(User.id == session.user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="用户不存在")

    return user


class RegisterRequest(BaseModel):
    username: str
    password: str
    role: str
    real_name: str = ""


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """用户注册 - 数据存入users表"""
    # 检查用户名是否已存在
    existing = db.query(User).filter(User.username == request.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="用户名已存在")

    # 验证角色
    if request.role not in ['teacher', 'student']:
        raise HTTPException(status_code=400, detail="角色必须是 teacher 或 student")

    # 创建新用户
    new_user = User(
        username=request.username,
        password=request.password,  # 实际应用中应该加密
        role=request.role,
        real_name=request.real_name or request.username
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {
            "success": True,
            "message": "注册成功",
            "user": {
                "id": new_user.id,
                "username": new_user.username,
                "role": new_user.role,
                "real_name": new_user.real_name
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"注册失败: {str(e)}")


@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """用户登录"""
    user = db.query(User).filter(
        User.username == request.username,
        User.password == request.password
    ).first()

    if not user:
        raise HTTPException(status_code=401, detail="用户名或密码错误")

    # 生成token
    token = generate_token()
    expires_at = datetime.utcnow() + timedelta(days=7)

    # 删除旧的session
    db.query(SessionModel).filter(SessionModel.user_id == user.id).delete()

    # 创建新session
    session = SessionModel(
        user_id=user.id,
        token=token,
        expires_at=expires_at
    )
    db.add(session)
    db.commit()

    return {
        "success": True,
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "real_name": user.real_name or user.username,
            "student_id": user.student_id or "",
            "class_name": user.class_name or "",
            "subject": user.subject or ""
        }
    }


@router.post("/logout")
def logout(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """用户登出"""
    token = credentials.credentials
    db.query(SessionModel).filter(SessionModel.token == token).delete()
    db.commit()
    return {"success": True}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """获取当前用户信息"""
    return {
        "id": current_user.id,
        "username": current_user.username,
        "role": current_user.role,
        "real_name": current_user.real_name or current_user.username,
        "student_id": current_user.student_id or "",
        "class_name": current_user.class_name or "",
        "subject": current_user.subject or ""
    }