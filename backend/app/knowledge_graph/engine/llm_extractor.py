# engine/llm_extractor.py
import ollama
import json

def extract_knowledge_with_llm(text_chunk: str) -> dict:
    """
    调用本地 Ollama (Qwen2.5) 提取知识点和关系
    """
    prompt = f"""
    你是一个教育领域的知识图谱构建助手。请从以下文本中提取关键知识点（实体）和它们之间的关系。

    文本内容：
    {text_chunk[:1500]} ... (省略号表示截断)

    要求：
    1. 提取核心概念、定理、公式、人物等作为节点。
    2. 提取节点之间的关系（如：属于、包含、前置知识、公式推导等）。
    3. 必须返回严格的 JSON 格式，不要包含任何其他解释文字。
    4. JSON 结构如下：
    {{
        "nodes": [
            {{"name": "节点名称", "category": "分类", "description": "简短描述"}}
        ],
        "edges": [
            {{"source": "源节点名称", "target": "目标节点名称", "relationship": "关系名称"}}
        ]
    }}
    """

    try:
        # 调用本地模型
        response = ollama.chat(model='qwen2.5:7b', messages=[
            {'role': 'user', 'content': prompt},
        ])

        # 解析 JSON
        content = response['message']['content']
        # 清理可能存在的 markdown 代码块标记
        content = content.replace("```json", "").replace("```", "").strip()
        result = json.loads(content)
        return result
    except Exception as e:
        print(f"LLM 提取失败: {e}")
        return {"nodes": [], "edges": []}