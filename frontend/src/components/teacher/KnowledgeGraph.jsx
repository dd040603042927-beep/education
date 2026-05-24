import { knowledgeGraphStyles } from '../../styles/teacherStyles';

function KnowledgeGraph({ show, onClose, graphData }) {
  if (!show) return null;

  // 如果没有传入数据，使用默认数据
  const displayData = graphData?.data || {
    nodes: [
      { name: '概念A', category: '核心概念', description: '这是概念A的描述' },
      { name: '概念B', category: '核心概念', description: '这是概念B的描述' },
      { name: '定理C', category: '定理', description: '这是定理C的描述' },
      { name: '公式D', category: '公式', description: '这是公式D的描述' }
    ],
    edges: [
      { source: '概念A', target: '概念B', relationship: '包含' },
      { source: '概念B', target: '定理C', relationship: '推导' },
      { source: '定理C', target: '公式D', relationship: '应用' }
    ]
  };

  // 按类别分组节点
  const groupedNodes = displayData.nodes.reduce((acc, node) => {
    const category = node.category || '其他';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(node);
    return acc;
  }, {});

  return (
    <div style={knowledgeGraphStyles.overlay} onClick={onClose}>
      <div style={knowledgeGraphStyles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={knowledgeGraphStyles.header}>
          <h3>🗺️ {graphData?.name || '知识图谱详情'}</h3>
          <button style={knowledgeGraphStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* 图谱基本信息 */}
        {graphData && (
          <div style={knowledgeGraphStyles.infoSection}>
            <div style={knowledgeGraphStyles.infoItem}>
              <span style={knowledgeGraphStyles.infoLabel}>文件名:</span>
              <span style={knowledgeGraphStyles.infoValue}>{graphData.fileName}</span>
            </div>
            <div style={knowledgeGraphStyles.infoItem}>
              <span style={knowledgeGraphStyles.infoLabel}>节点数:</span>
              <span style={knowledgeGraphStyles.infoValue}>{graphData.nodes}个</span>
            </div>
            <div style={knowledgeGraphStyles.infoItem}>
              <span style={knowledgeGraphStyles.infoLabel}>关系数:</span>
              <span style={knowledgeGraphStyles.infoValue}>{graphData.edges}个</span>
            </div>
            <div style={knowledgeGraphStyles.infoItem}>
              <span style={knowledgeGraphStyles.infoLabel}>生成时间:</span>
              <span style={knowledgeGraphStyles.infoValue}>{graphData.createdAt}</span>
            </div>
          </div>
        )}

        <div style={knowledgeGraphStyles.container}>
          {/* 按类别显示节点 */}
          {Object.entries(groupedNodes).map(([category, nodes], idx) => (
            <div key={idx} style={knowledgeGraphStyles.category}>
              <div style={knowledgeGraphStyles.categoryTitle}>
                📌 {category} ({nodes.length}个)
              </div>
              <div style={knowledgeGraphStyles.children}>
                {nodes.map((node, childIdx) => (
                  <div
                    key={childIdx}
                    style={knowledgeGraphStyles.node}
                    title={node.description}
                  >
                    {node.name}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* 显示关系边 */}
          {displayData.edges.length > 0 && (
            <div style={knowledgeGraphStyles.category}>
              <div style={knowledgeGraphStyles.categoryTitle}>
                🔗 关系连接 ({displayData.edges.length}个)
              </div>
              <div style={knowledgeGraphStyles.edgesList}>
                {displayData.edges.map((edge, idx) => (
                  <div key={idx} style={knowledgeGraphStyles.edgeItem}>
                    <span style={knowledgeGraphStyles.edgeNode}>{edge.source}</span>
                    <span style={knowledgeGraphStyles.edgeRelationship}>{edge.relationship}</span>
                    <span style={knowledgeGraphStyles.edgeNode}>{edge.target}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={knowledgeGraphStyles.footer}>
          <p>💡 知识图谱基于学科核心概念构建，点击节点可查看更多教学资源</p>
        </div>
      </div>
    </div>
  );
}

export default KnowledgeGraph;