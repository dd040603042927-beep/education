from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
import secrets
import io
import openpyxl
from fastapi.responses import StreamingResponse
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

        classes = db.query(Class).filter(Class.teacher_id == current_user.id).all()

        print(f"查询到 {len(classes)} 个班级")
        for cls in classes:
            print(f"  - 班级: id={cls.id}, name={cls.name}, teacher_id={cls.teacher_id}, class_code={cls.class_code}")

        result = []
        for cls in classes:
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


# ========== Excel导入学生 ==========

@router.post("/import-students-excel/{class_id}")
async def import_students_from_excel(
    class_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """从Excel文件批量导入学生 - 表头格式：班级号 | 班级 | 姓名 | 学号"""
    try:
        if current_user.role != "teacher":
            raise HTTPException(status_code=403, detail="只有老师可以操作")

        class_obj = db.query(Class).filter(
            Class.id == class_id,
            Class.teacher_id == current_user.id
        ).first()

        if not class_obj:
            raise HTTPException(status_code=404, detail="班级不存在或无权限")

        # 验证文件类型
        if not file.filename.endswith(('.xlsx', '.xls')):
            raise HTTPException(status_code=400, detail="只支持Excel文件（.xlsx或.xls）")

        # 读取Excel文件
        contents = await file.read()
        try:
            workbook = openpyxl.load_workbook(io.BytesIO(contents))
            sheet = workbook.active
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Excel文件读取失败: {str(e)}")

        # 检查表头（第一行）- 格式：班级号 | 班级 | 姓名 | 学号
        first_row = [cell.value for cell in sheet[1]]
        print(f"Excel表头: {first_row}")

        # 查找各列索引（支持多种表头名称）
        # 班级号列 - 可选
        class_code_col_idx = None
        # 班级名列 - 可选
        class_name_col_idx = None
        # 姓名列 - 必填
        name_col_idx = None
        # 学号列 - 必填
        student_id_col_idx = None

        for idx, cell_value in enumerate(first_row):
            if cell_value:
                cell_str = str(cell_value).strip()
                # 班级号列
                if cell_str in ['班级号', '班级码', 'class_code', 'ClassCode']:
                    class_code_col_idx = idx
                # 班级名列
                if cell_str in ['班级', '班级名称', 'class_name', 'ClassName']:
                    class_name_col_idx = idx
                # 姓名列
                if cell_str in ['姓名', '名字', 'Name', 'name']:
                    name_col_idx = idx
                # 学号列
                if cell_str in ['学号', '学籍号', 'StudentID', 'student_id', 'studentId']:
                    student_id_col_idx = idx

        # 如果没有找到标准表头，尝试按列位置（第一列姓名，第二列学号）
        if name_col_idx is None and len(first_row) >= 1:
            # 如果第一列不是班级相关字段，则认为是姓名
            first_col_str = str(first_row[0]).strip() if first_row[0] else ""
            if first_col_str not in ['班级号', '班级码', '班级', '班级名称']:
                name_col_idx = 0

        if student_id_col_idx is None and len(first_row) >= 2:
            student_id_col_idx = 1

        # 验证必填列
        if name_col_idx is None:
            raise HTTPException(status_code=400, detail="Excel格式错误：未找到'姓名'列")

        if student_id_col_idx is None:
            raise HTTPException(status_code=400, detail="Excel格式错误：未找到'学号'列")

        print(f"列索引 - 班级号: {class_code_col_idx}, 班级名: {class_name_col_idx}, 姓名: {name_col_idx}, 学号: {student_id_col_idx}")

        students_added = []
        errors = []

        # 从第二行开始读取数据
        for row_idx, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
            if row_idx > 1000:  # 限制最多导入1000条
                errors.append(f"已达到最大导入数量限制（1000条），后续数据未处理")
                break

            # 获取各列数据
            class_code_value = None
            class_name_value = None
            name = None
            student_id = None

            if class_code_col_idx is not None and class_code_col_idx < len(row):
                class_code_value = row[class_code_col_idx]

            if class_name_col_idx is not None and class_name_col_idx < len(row):
                class_name_value = row[class_name_col_idx]

            if name_col_idx is not None and name_col_idx < len(row):
                name = row[name_col_idx]

            if student_id_col_idx is not None and student_id_col_idx < len(row):
                student_id = row[student_id_col_idx]

            # 转换为字符串并去除空格
            name = str(name).strip() if name and str(name) != 'None' else None
            student_id = str(student_id).strip() if student_id and str(student_id) != 'None' else None

            print(f"第{row_idx}行: 班级号={class_code_value}, 班级名={class_name_value}, 姓名={name}, 学号={student_id}")

            # 验证数据
            if not name:
                errors.append(f"第{row_idx}行：姓名为空")
                continue

            if not student_id:
                errors.append(f"第{row_idx}行：学号为空")
                continue

            # 检查学号是否已在当前班级中存在
            existing = db.query(StudentClass).filter(
                StudentClass.class_id == class_id,
                StudentClass.student_number == student_id,
                StudentClass.is_active == True
            ).first()

            if existing:
                errors.append(f"第{row_idx}行：学号 {student_id} 已存在于当前班级")
                continue

            # 查找学生用户（通过学号匹配用户名）
            student_user = db.query(User).filter(
                User.username == student_id,
                User.role == "student"
            ).first()

            # 如果学生用户不存在，可以选择创建或跳过
            # 这里选择允许导入，student_id 字段留空

            # 写入 student_classes 表
            student_class_entry = StudentClass(
                student_id=student_user.id if student_user else None,
                class_id=class_id,
                student_name=name,
                student_number=student_id,
                is_active=1
            )
            db.add(student_class_entry)

            # 同时写入 class_roster 表（用于兼容）
            roster_entry = ClassRoster(
                class_id=class_id,
                student_name=name,
                student_number=student_id,
                is_verified=1
            )
            db.add(roster_entry)

            students_added.append({
                "name": name,
                "student_id": student_id
            })

        if students_added:
            db.commit()

        print(f"导入完成: 成功{len(students_added)}人, 失败{len(errors)}人")

        return {
            "success": True,
            "class_id": class_id,
            "class_name": class_obj.name,
            "class_code": class_obj.class_code,
            "added_count": len(students_added),
            "students": students_added,
            "errors": errors,
            "message": f"成功导入 {len(students_added)} 名学生到班级 '{class_obj.name}'" + (f"，{len(errors)}条失败" if errors else "")
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        print(f"Excel导入失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Excel导入失败: {str(e)}")


@router.get("/download-student-template")
async def download_student_template():
    """下载学生导入Excel模板 - 表头格式：班级号 | 班级 | 姓名 | 学号"""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "学生导入模板"

    # 设置表头（与图片格式一致：班级号 | 班级 | 姓名 | 学号）
    ws['A1'] = "班级号"
    ws['B1'] = "班级"
    ws['C1'] = "姓名"
    ws['D1'] = "学号"

    # 设置示例数据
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

    # 设置样式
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

    # 设置列宽
    ws.column_dimensions['A'].width = 15
    ws.column_dimensions['B'].width = 15
    ws.column_dimensions['C'].width = 15
    ws.column_dimensions['D'].width = 15

    # 设置行高
    ws.row_dimensions[1].height = 25
    for row in range(2, 5):
        ws.row_dimensions[row].height = 20

    # 添加说明sheet
    wb.create_sheet("填写说明")
    instruction_sheet = wb["填写说明"]
    instruction_sheet['A1'] = "📋 学生导入模板填写说明"
    instruction_sheet['A2'] = "1. 班级号：可选，班级的唯一标识码（如：121CA1）"
    instruction_sheet['A3'] = "2. 班级：可选，班级名称（如：豆1班）"
    instruction_sheet['A4'] = "3. 姓名：必填，学生的真实姓名"
    instruction_sheet['A5'] = "4. 学号：必填，学生的唯一标识（不能重复）"
    instruction_sheet['A6'] = "5. 从第2行开始填写数据，请勿修改表头"
    instruction_sheet['A7'] = "6. 支持.xlsx和.xls格式"
    instruction_sheet['A8'] = "7. 系统会根据选择的班级导入，表格中的班级信息仅供参考"

    # 设置说明sheet样式
    for row in range(1, 9):
        instruction_sheet[f'A{row}'].font = Font(size=11)
    instruction_sheet.column_dimensions['A'].width = 60

    # 保存到内存
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=student_import_template.xlsx"}
    )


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

        students = db.query(StudentClass).filter(
            StudentClass.class_id == class_id,
            StudentClass.is_active == True
        ).all()

        print(f"班级 {class_id} ({class_obj.name}) 的学生数量: {len(students)}")
        for s in students:
            print(f"  - 学生: id={s.id}, name={s.student_name}, 学号={s.student_number}, student_id={s.student_id}")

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