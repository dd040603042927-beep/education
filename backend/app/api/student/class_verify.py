from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from ...core.database import get_db
from ...models.user import User
from ...models.class_ import Class, ClassRoster
from ...api.auth.auth import get_current_user

router = APIRouter(prefix="/api/student", tags=["学生功能"])


class JoinClassRequest(BaseModel):
    student_name: str
    student_number: str
    class_name: str


class VerifyJoinResponse(BaseModel):
    success: bool
    message: str
    class_id: Optional[int] = None
    class_name: Optional[str] = None
    teacher_name: Optional[str] = None
    student_number: Optional[str] = None


@router.post("/join-class", response_model=VerifyJoinResponse)
def verify_and_join_class(
    request: JoinClassRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    学生验证并加入班级
    验证逻辑：
    1. 检查用户是否是学生角色
    2. 检查班级是否存在
    3. 检查学生信息是否在老师预录入的名单中（验证姓名和学号）
    4. 验证通过后更新class_roster表的验证状态
    5. 更新用户表中的信息
    """
    print(f"\n=== 加入班级请求 ===")
    print(f"学生ID: {current_user.id}")
    print(f"学生用户名: {current_user.username}")
    print(f"请求姓名: '{request.student_name}'")
    print(f"请求学号: '{request.student_number}'")
    print(f"请求班级: '{request.class_name}'")

    # 1. 检查用户是否是学生角色
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="只有学生可以加入班级")

    # 2. 验证必填字段
    if not request.student_name or not request.student_name.strip():
        return VerifyJoinResponse(
            success=False,
            message="请填写您的姓名"
        )

    if not request.student_number or not request.student_number.strip():
        return VerifyJoinResponse(
            success=False,
            message="请填写学号"
        )

    if not request.class_name or not request.class_name.strip():
        return VerifyJoinResponse(
            success=False,
            message="请填写班级名称"
        )

    # 3. 检查班级是否存在
    class_obj = db.query(Class).filter(Class.name == request.class_name.strip()).first()
    if not class_obj:
        print(f"❌ 班级不存在: {request.class_name}")
        return VerifyJoinResponse(
            success=False,
            message=f"班级 '{request.class_name}' 不存在，请确认班级名称是否正确"
        )

    print(f"✅ 找到班级: ID={class_obj.id}, 名称={class_obj.name}")

    # 4. 检查学生信息是否在老师预录入的名单中（class_roster表）
    roster_entry = db.query(ClassRoster).filter(
        ClassRoster.class_id == class_obj.id,
        ClassRoster.student_number == request.student_number.strip()
    ).first()

    print(f"查询预录入名单: class_id={class_obj.id}, student_number={request.student_number}")

    if not roster_entry:
        # 打印该班级所有预录入学生，方便调试
        all_rosters = db.query(ClassRoster).filter(ClassRoster.class_id == class_obj.id).all()
        print(f"班级预录入学生列表:")
        for r in all_rosters:
            print(f"  - 姓名: '{r.student_name}', 学号: '{r.student_number}'")

        return VerifyJoinResponse(
            success=False,
            message=f"学号 {request.student_number} 不在班级 '{request.class_name}' 的学生名单中，请联系老师确认"
        )

    print(f"✅ 找到预录入记录: 姓名='{roster_entry.student_name}', 学号='{roster_entry.student_number}'")

    # 5. 验证姓名是否匹配（忽略前后空格）
    if roster_entry.student_name.strip() != request.student_name.strip():
        print(f"❌ 姓名不匹配: 预录入='{roster_entry.student_name}', 请求='{request.student_name}'")
        return VerifyJoinResponse(
            success=False,
            message=f"姓名与学号不匹配，该学号对应的学生是 '{roster_entry.student_name}'"
        )

    print(f"✅ 姓名验证通过")

    # 6. 检查是否已经验证过
    if roster_entry.is_verified == 1:
        print(f"❌ 学生已加入过班级")
        return VerifyJoinResponse(
            success=False,
            message="您已经加入过这个班级了"
        )

    # 7. 获取老师信息
    teacher = db.query(User).filter(User.id == class_obj.teacher_id).first()

    # 8. 更新验证状态（class_roster表）
    roster_entry.is_verified = 1

    # 9. 更新用户表中的信息
    current_user.real_name = request.student_name.strip()
    current_user.student_id = request.student_number.strip()
    current_user.class_name = request.class_name.strip()

    db.commit()

    print(f"✅ 成功加入班级！")

    return VerifyJoinResponse(
        success=True,
        message=f"验证成功！欢迎 {request.student_name} 加入 '{request.class_name}'",
        class_id=class_obj.id,
        class_name=class_obj.name,
        teacher_name=teacher.real_name if teacher and teacher.real_name else teacher.username if teacher else "未知",
        student_number=request.student_number
    )


@router.get("/my-class-info")
def get_my_class_info(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """获取当前学生加入的班级信息"""
    if current_user.role != "student":
        return {"success": False, "message": "只有学生可以查看"}

    # 从class_roster表查询学生是否已验证
    roster_entry = db.query(ClassRoster).filter(
        ClassRoster.student_number == current_user.username,
        ClassRoster.is_verified == 1
    ).first()

    if not roster_entry:
        return {
            "success": True,
            "in_class": False,
            "message": "暂未加入任何班级"
        }

    class_obj = db.query(Class).filter(Class.id == roster_entry.class_id).first()

    return {
        "success": True,
        "in_class": True,
        "class_id": roster_entry.class_id,
        "class_name": class_obj.name if class_obj else None,
        "subject": class_obj.subject if class_obj else None,
        "student_name": roster_entry.student_name,
        "student_number": roster_entry.student_number,
        "joined_at": roster_entry.created_at.strftime("%Y/%m/%d %H:%M:%S") if roster_entry.created_at else None
    }