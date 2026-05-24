# engine/hanlp_cleaner.py
# 注意：实际使用 HanLP 需要安装模型，这里使用简单的词性过滤和去重作为示例
# 如果需要高级功能，需要加载 HanLP 预训练模型

def clean_nodes(nodes: list) -> list:
    """
    使用 HanLP 逻辑清洗节点
    1. 去重
    2. 过滤过短的无效节点
    """
    unique_nodes = {}
    for node in nodes:
        name = node.get("name", "").strip()
        if len(name) > 1: # 过滤单字
            if name not in unique_nodes:
                unique_nodes[name] = node
            else:
                # 合并描述（如果已存在）
                unique_nodes[name]["description"] += " " + node.get("description", "")

    return list(unique_nodes.values())

def validate_edges(edges: list, valid_nodes: list) -> list:
    """
    验证边连接的节点是否存在于节点列表中
    """
    node_names = {n["name"] for n in valid_nodes}
    valid_edges = []
    for edge in edges:
        if edge["source"] in node_names and edge["target"] in node_names:
            valid_edges.append(edge)
    return valid_edges