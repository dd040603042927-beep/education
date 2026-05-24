# storage/sqlite_repo.py
import sqlite3
import json
import os
import uuid

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "knowledge.db")

def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 创建书籍表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS books (
            id TEXT PRIMARY KEY,
            filename TEXT,
            status TEXT DEFAULT 'processing'
        )
    ''')

    # 创建节点表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS graph_nodes (
            id TEXT PRIMARY KEY,
            book_id TEXT,
            name TEXT,
            category TEXT,
            description TEXT,
            FOREIGN KEY(book_id) REFERENCES books(id)
        )
    ''')

    # 创建边表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS graph_edges (
            id TEXT PRIMARY KEY,
            book_id TEXT,
            source_node TEXT,
            target_node TEXT,
            relationship TEXT,
            FOREIGN KEY(book_id) REFERENCES books(id)
        )
    ''')

    conn.commit()
    conn.close()

def save_graph_to_db(book_id: str, nodes: list, edges: list):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 保存节点
    for node in nodes:
        node_id = str(uuid.uuid4())
        cursor.execute(
            "INSERT INTO graph_nodes (id, book_id, name, category, description) VALUES (?, ?, ?, ?, ?)",
            (node_id, book_id, node["name"], node.get("category", ""), node.get("description", ""))
        )

    # 保存边
    for edge in edges:
        edge_id = str(uuid.uuid4())
        cursor.execute(
            "INSERT INTO graph_edges (id, book_id, source_node, target_node, relationship) VALUES (?, ?, ?, ?, ?)",
            (edge_id, book_id, edge["source"], edge["target"], edge["relationship"])
        )

    # 更新书籍状态
    cursor.execute("UPDATE books SET status = 'completed' WHERE id = ?", (book_id,))

    conn.commit()
    conn.close()

def get_graph_from_db(book_id: str):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    nodes = cursor.execute("SELECT * FROM graph_nodes WHERE book_id = ?", (book_id,)).fetchall()
    edges = cursor.execute("SELECT * FROM graph_edges WHERE book_id = ?", (book_id,)).fetchall()

    conn.close()
    return [dict(n) for n in nodes], [dict(e) for e in edges]