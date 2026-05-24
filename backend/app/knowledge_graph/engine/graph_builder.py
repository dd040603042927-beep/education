# engine/graph_builder.py
import networkx as nx

def build_graph_structure(nodes: list, edges: list) -> nx.Graph:
    """
    使用 NetworkX 构建图结构并分析
    """
    G = nx.Graph()

    # 添加节点
    for node in nodes:
        G.add_node(node["name"], category=node.get("category", "未知"), description=node.get("description", ""))

    # 添加边
    for edge in edges:
        if G.has_node(edge["source"]) and G.has_node(edge["target"]):
            G.add_edge(edge["source"], edge["target"], relationship=edge["relationship"])

    return G