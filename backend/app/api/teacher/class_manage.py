from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
import secrets
from ...core.database import get_db
from ...models.user import User
from ...models.class_ import Class, ClassRoster, StudentClass
from ...api.auth.auth import get_current_user

router = APIRouter(prefix="/api/teacher/class", tags=["老师班级管理"])


class CreateClassRequest(BaseModel):
    name: str
    subject: Optional[str] = None


class AddStudentRequest(BaseModel):
    student_name: str
    student_number: str


@router.post("/create")
def create_class(
    request: CreateClassRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """老师创建班级 - 数据存入classes表"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以创建班级")

        print(f"创建班级 - 当前用户: id={current_user.id}, username={current_user.username}, role={current_user.role}")

        existing = db.query(Class).filter(
            Class.name == request.name,
            Class.teacher_id == current_user.id
        ).first()

        if existing:
            raise HTTPException(status_code=400, detail="班级名称已存在")

        class_code = secrets.token_hex(3).upper()
        while db.query(Class).filter(Class.class_code == class_code).first():
            class_code = secrets.token_hex(3).upper()

        new_class = Class(
            name=request.name.strip(),
            teacher_id=current_user.id,
            class_code=class_code,
            subject=request.subject.strip() if request.subject else None
        )

        db.add(new_class)
        db.commit()
        db.refresh(new_class)

        print(f"班级创建成功: id={new_class.id}, name={new_class.name}, teacher_id={new_class.teacher_id}, class_code={new_class.class_code}")

        return {
            "success": True,
            "class_id": new_class.id,
            "class_name": new_class.name,
            "class_code": class_code,
            "subject": request.subject,
            "message": f"班级 '{request.name}' 创建成功！"
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        print(f"创建班级失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"创建班级失败: {str(e)}")


@router.get("/my-classes")
def get_my_classes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """老师获取自己创建的班级列表"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以查看")

        print(f"获取班级列表 - 当前用户: id={current_user.id}, username={current_user.username}")

        # 查询该老师创建的所有班级
        classes = db.query(Class).filter(Class.teacher_id == current_user.id).all()

        print(f"查询到 {len(classes)} 个班级")
        for cls in classes:
            print(f"  - 班级: id={cls.id}, name={cls.name}, teacher_id={cls.teacher_id}, class_code={cls.class_code}")

        result = []
        for cls in classes:
            # 获取所有学生数量
            student_count = db.query(StudentClass).filter(
                StudentClass.class_id == cls.id,
                StudentClass.is_active == True
            ).count()

            result.append({
                "id": cls.id,
                "name": cls.name,
                "subject": cls.subject,
                "class_code": cls.class_code,
                "student_count": student_count,
                "created_at": cls.created_at.strftime("%Y-%m-%d %H:%M:%S") if cls.created_at else None
            })

        return {"success": True, "classes": result}

    except HTTPException:
        raise
    except Exception as e:
        print(f"获取班级列表失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"获取班级列表失败: {str(e)}")


@router.post("/add-student/{class_id}")
def add_student_to_class(
    class_id: int,
    student: AddStudentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """老师添加学生到班级 - 同时写入 class_roster 和 student_classes 表"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以操作")

        class_obj = db.query(Class).filter(
            Class.id == class_id,
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在或无权限")

        if not student.student_name or not student.student_name.strip():
            raise HTTPException(status_code=400, detail="学生姓名不能为空")

        if not student.student_number or not student.student_number.strip():
            raise HTTPException(status_code=400, detail="学号不能为空")

        # 检查学生是否已存在
        existing = db.query(ClassRoster).filter(
            ClassRoster.class_id == class_id,
            ClassRoster.student_number == student.student_number.strip()
        ).first()

        if existing:
            raise HTTPException(status_code=400, detail=f"学号 {student.student_number} 已存在")

        # 1. 写入 class_roster 表（预录入名单）
        roster_entry = ClassRoster(
            class_id=class_id,
            student_name=student.student_name.strip(),
            student_number=student.student_number.strip(),
            is_verified=1
        )
        db.add(roster_entry)

        # 2. 写入 student_classes 表（学生班级关联）
        # 查找学生用户（通过学号匹配用户名）
        student_user = db.query(User).filter(
            User.username == student.student_number.strip(),
            User.role == "student"
        ).first()

        student_class_entry = StudentClass(
            student_id=student_user.id if student_user else None,
            class_id=class_id,
            student_name=student.student_name.strip(),
            student_number=student.student_number.strip(),
            is_active=1
        )
        db.add(student_class_entry)

        db.commit()

        return {
            "success": True,
            "message": f"学生 {student.student_name} ({student.student_number}) 已添加到班级"
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"添加学生失败: {str(e)}")


@router.post("/import-by-code")
def import_students_by_class_code(
    students: List[AddStudentRequest],
    class_code: str = Query(..., description="班级码"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """通过班级码批量导入学生到班级 - 同时写入 class_roster 和 student_classes 表"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以操作")

        # 通过 class_code 查找班级
        class_obj = db.query(Class).filter(
            Class.class_code == class_code.upper().strip(),
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail=f"班级码 {class_code} 不存在或无权限")

        class_id = class_obj.id

        success_count = 0
        failed_count = 0
        failed_students = []

        for student in students:
            if not student.student_name or not student.student_name.strip():
                failed_count += 1
                failed_students.append(f"{student.student_name or '空姓名'} - 姓名为空")
                continue

            if not student.student_number or not student.student_number.strip():
                failed_count += 1
                failed_students.append(f"{student.student_name} - 学号为空")
                continue

            # 检查是否已存在
            existing = db.query(ClassRoster).filter(
                ClassRoster.class_id == class_id,
                ClassRoster.student_number == student.student_number.strip()
            ).first()

            if not existing:
                # 1. 写入 class_roster
                roster_entry = ClassRoster(
                    class_id=class_id,
                    student_name=student.student_name.strip(),
                    student_number=student.student_number.strip(),
                    is_verified=1
                )
                db.add(roster_entry)

                # 2. 写入 student_classes
                student_user = db.query(User).filter(
                    User.username == student.student_number.strip(),
                    User.role == "student"
                ).first()

                # 检查是否已有关联记录
                existing_student_class = db.query(StudentClass).filter(
                    StudentClass.class_id == class_id,
                    StudentClass.student_number == student.student_number.strip(),
                    StudentClass.is_active == True
                ).first()

                if not existing_student_class:
                    student_class_entry = StudentClass(
                        student_id=student_user.id if student_user else None,
                        class_id=class_id,
                        student_name=student.student_name.strip(),
                        student_number=student.student_number.strip(),
                        is_active=1
                    )
                    db.add(student_class_entry)

                success_count += 1
            else:
                failed_count += 1
                failed_students.append(f"{student.student_name} - 学号已存在")

        db.commit()

        return {
            "success": True,
            "message": f"成功导入 {success_count} 名学生到班级 '{class_obj.name}'，失败 {failed_count} 名",
            "class_id": class_id,
            "class_name": class_obj.name,
            "class_code": class_obj.class_code,
            "count": success_count,
            "failed_students": failed_students if failed_students else None
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"批量导入失败: {str(e)}")


@router.post("/import-students/{class_id}")
def import_students_batch(
    class_id: int,
    students: List[AddStudentRequest],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """批量导入学生到班级 - 同时写入 class_roster 和 student_classes 表"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以操作")

        class_obj = db.query(Class).filter(
            Class.id == class_id,
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在或无权限")

        success_count = 0
        failed_count = 0
        failed_students = []

        for student in students:
            if not student.student_name or not student.student_name.strip():
                failed_count += 1
                failed_students.append(f"{student.student_name or '空姓名'} - 姓名为空")
                continue

            if not student.student_number or not student.student_number.strip():
                failed_count += 1
                failed_students.append(f"{student.student_name} - 学号为空")
                continue

            # 检查是否已存在
            existing = db.query(ClassRoster).filter(
                ClassRoster.class_id == class_id,
                ClassRoster.student_number == student.student_number.strip()
            ).first()

            if not existing:
                # 1. 写入 class_roster
                roster_entry = ClassRoster(
                    class_id=class_id,
                    student_name=student.student_name.strip(),
                    student_number=student.student_number.strip(),
                    is_verified=1
                )
                db.add(roster_entry)

                # 2. 写入 student_classes
                student_user = db.query(User).filter(
                    User.username == student.student_number.strip(),
                    User.role == "student"
                ).first()

                student_class_entry = StudentClass(
                    student_id=student_user.id if student_user else None,
                    class_id=class_id,
                    student_name=student.student_name.strip(),
                    student_number=student.student_number.strip(),
                    is_active=1
                )
                db.add(student_class_entry)

                success_count += 1
            else:
                failed_count += 1
                failed_students.append(f"{student.student_name} - 学号已存在")

        db.commit()

        return {
            "success": True,
            "message": f"成功导入 {success_count} 名学生，失败 {failed_count} 名",
            "count": success_count,
            "failed_students": failed_students if failed_students else None
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"批量导入失败: {str(e)}")


@router.get("/students/{class_id}")
def get_class_students(
    class_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """获取班级学生列表 - 从 student_classes 表读取"""
    try:
        class_obj = db.query(Class).filter(Class.id == class_id).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在")

        if current_user.role == "teacher" and class_obj.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="无权限查看")

        # 从 student_classes 表获取学生
        students = db.query(StudentClass).filter(
            StudentClass.class_id == class_id,
            StudentClass.is_active == True
        ).all()

        print(f"班级 {class_id} ({class_obj.name}) 的学生数量: {len(students)}")
        for s in students:
            print(f"  - 学生: {s.student_name}, 学号: {s.student_number}")

        return {
            "success": True,
            "class_id": class_obj.id,
            "class_name": class_obj.name,
            "students": [
                {
                    "id": s.id,
                    "name": s.student_name,
                    "student_id": s.student_number,
                    "joined_at": s.joined_at.strftime("%Y/%m/%d %H:%M:%S") if s.joined_at else None
                }
                for s in students
            ]
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"获取学生列表失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"获取学生列表失败: {str(e)}")


@router.delete("/student/{class_id}/{student_id}")
def remove_student(
    class_id: int,
    student_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """从班级移除学生 - 软删除"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以操作")

        class_obj = db.query(Class).filter(
            Class.id == class_id,
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在或无权限")

        # 从 student_classes 表软删除
        student_entry = db.query(StudentClass).filter(
            StudentClass.id == student_id,
            StudentClass.class_id == class_id
        ).first()

        if not student_entry:
            raise HTTPException(status_code=404, detail="学生不存在")

        student_entry.is_active = False
        db.commit()

        return {"success": True, "message": "学生已从班级移除"}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"移除学生失败: {str(e)}")


@router.delete("/class/{class_id}")
def delete_class(
    class_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """删除班级"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以操作")

        class_obj = db.query(Class).filter(
            Class.id == class_id,
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在或无权限")

        class_name = class_obj.name

        # 删除关联的学生记录
        db.query(StudentClass).filter(StudentClass.class_id == class_id).delete()
        db.query(ClassRoster).filter(ClassRoster.class_id == class_id).delete()

        # 删除班级
        db.delete(class_obj)
        db.commit()

        return {"success": True, "message": f"班级 '{class_name}' 已删除"}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"删除班级失败: {str(e)}")


@router.get("/class-detail/{class_id}")
def get_class_detail(
    class_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """获取班级详细信息"""
    try:
        class_obj = db.query(Class).filter(Class.id == class_id).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在")

        if current_user.role == "teacher" and class_obj.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="无权限查看")

        return {
            "success": True,
            "class": {
                "id": class_obj.id,
                "name": class_obj.name,
                "subject": class_obj.subject,
                "class_code": class_obj.class_code,
                "teacher_id": class_obj.teacher_id,
                "created_at": class_obj.created_at.strftime("%Y-%m-%d %H:%M:%S") if class_obj.created_at else None
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取班级详情失败: {str(e)}")


# ========== 兼容旧接口 ==========

@router.get("/roster/{class_id}")
def get_class_roster(
    class_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """获取班级预录入名单"""
    try:
        class_obj = db.query(Class).filter(Class.id == class_id).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在")

        if current_user.role == "teacher" and class_obj.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="无权限查看")

        roster = db.query(ClassRoster).filter(ClassRoster.class_id == class_id).all()

        return {
            "success": True,
            "class_name": class_obj.name,
            "students": [
                {
                    "id": r.id,
                    "name": r.student_name,
                    "student_number": r.student_number
                }
                for r in roster
            ]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取班级名单失败: {str(e)}")


@router.get("/verified-students/{class_id}")
def get_verified_students(
    class_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """获取已验证的学生列表"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以查看")

        class_obj = db.query(Class).filter(
            Class.id == class_id,
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在或无权限")

        students = db.query(StudentClass).filter(
            StudentClass.class_id == class_id,
            StudentClass.is_active == True
        ).all()

        return {
            "success": True,
            "verified_students": [
                {
                    "id": s.id,
                    "name": s.student_name,
                    "student_number": s.student_number,
                    "joined_at": s.joined_at.strftime("%Y-%m-%d %H:%M:%S") if s.joined_at else None
                }
                for s in students
            ],
            "pending_students": []
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"获取学生列表失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"获取学生列表失败: {str(e)}")