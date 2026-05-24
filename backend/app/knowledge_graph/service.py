# service.py
import os
import uuid
from .parsers.pdf_parser import parse_pdf
from .parsers.text_parser import parse_text
from .engine.llm_extractor import extract_knowledge_with_llm
from .engine.hanlp_cleaner import clean_nodes, validate_edges
from .engine.graph_builder import build_graph_structure
from .storage.sqlite_repo import init_db, save_graph_to_db, DB_PATH

def process_book_upload(file_path: str, file_type: str) -> str:
    """
    处理上传的书籍文件：解析 -> 提取 -> 清洗 -> 存储
    返回 book_id
    """
    init_db()
    book_id = str(uuid.uuid4())

    # 1. 更新书籍状态为 processing (需要先插入一条记录，这里简化处理，实际应在 save_graph_to_db 中处理)
    import sqlite3
    conn = sqlite3.connect(DB_PATH)
    conn.execute("INSERT INTO books (id, filename, status) VALUES (?, ?, 'processing')", (book_id, os.path.basename(file_path)))
    conn.commit()
    conn.close()

    # 2. 解析文件
    print(f"开始解析文件: {file_path}")
    raw_text = ""
    if file_type == "application/pdf":
        raw_text = parse_pdf(file_path)
    else:
        raw_text = parse_text(file_path, file_type)

    if not raw_text:
        raise ValueError("无法从文件中提取文本")

    # 3. 分块处理 (简单按长度分块，避免 LLM 上下文超限)
    chunks = [raw_text[i:i+2000] for i in range(0, len(raw_text), 2000)]

    all_nodes = []
    all_edges = []

    # 4. LLM 提取
    print("开始 LLM 知识提取...")
    for i, chunk in enumerate(chunks):
        print(f"处理第 {i+1}/{len(chunks)} 块...")
        result = extract_knowledge_with_llm(chunk)
        all_nodes.extend(result.get("nodes", []))
        all_edges.extend(result.get("edges", []))

    # 5. 清洗和去重
    print("开始 HanLP 清洗...")
    unique_nodes = clean_nodes(all_nodes)
    valid_edges = validate_edges(all_edges, unique_nodes)

    # 6. 构建图结构 (用于验证连通性，可选)
    G = build_graph_structure(unique_nodes, valid_edges)

    # 7. 保存到数据库
    print("保存到 SQLite...")
    save_graph_to_db(book_id, unique_nodes, valid_edges)

    print("处理完成！")
    return book_id