# 在 teacher/api.py 或类似文件中
from fastapi import APIRouter, UploadFile, File
from app.knowledge_graph.service import process_book_upload
import shutil
import os

router = APIRouter()

@router.post("/upload_book")
async def upload_book(file: UploadFile = File(...)):
    # 保存临时文件
    temp_dir = "backend/data/uploads"
    os.makedirs(temp_dir, exist_ok=True)
    file_path = os.path.join(temp_dir, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # 异步调用处理逻辑（建议放在后台任务中）
    # 这里为了演示直接同步调用
    try:
        book_id = process_book_upload(file_path, file.content_type)
        return {"message": "图谱生成成功", "book_id": book_id}
    except Exception as e:
        return {"error": str(e)}