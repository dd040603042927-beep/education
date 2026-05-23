
function KnowledgeGraphModal({ showKnowledgeGraph, setShowKnowledgeGraph }) {
  const knowledgeData = {
    physics: {
      name: '物理知识图谱',
      nodes: [
        { name: '力学', children: ['牛顿定律', '动量守恒', '能量守恒', '万有引力'] },
        { name: '电磁学', children: ['静电场', '恒定电流', '磁场', '电磁感应'] },
        { name: '热学', children: ['分子动理论', '热力学定律', '物态变化'] },
        { name: '光学', children: ['几何光学', '波动光学', '光的干涉衍射'] },
        { name: '近代物理', children: ['相对论', '量子力学', '原子物理'] }
      ]
    }
  };

  if (!showKnowledgeGraph) return null;

  return (
    <div style={modalOverlay}>
      <div style={knowledgeGraphModalContent}>
        <div style={knowledgeGraphModalHeader}>
          <h3>🗺️ 物理学科知识图谱</h3>
          <button style={closeModalBtn} onClick={() => setShowKnowledgeGraph(false)}>
            ✕
          </button>
        </div>

        <div style={knowledgeGraphContainer}>
          {knowledgeData.physics.nodes.map((category, idx) => (
            <div key={idx} style={knowledgeCategoryStyle}>
              <div style={knowledgeCategoryTitle}>📌 {category.name}</div>
              <div style={knowledgeChildrenContainer}>
                {category.children.map((child, childIdx) => (
                  <div key={childIdx} style={knowledgeNodeStyle}>
                    {child}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={knowledgeGraphFooter}>
          <p>💡 知识图谱基于学科核心概念构建，点击节点可查看更多学习资源</p>
        </div>
      </div>
    </div>
  );
}

const modalOverlay = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
};

const knowledgeGraphModalContent = {
  background: 'white',
  padding: '24px',
  borderRadius: '24px',
  width: '600px',
  maxWidth: '90vw',
  maxHeight: '80vh',
  overflowY: 'auto'
};

const knowledgeGraphModalHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
  paddingBottom: '12px',
  borderBottom: '2px solid #eef2ff'
};

const closeModalBtn = {
  background: 'none',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  color: '#999'
};

const knowledgeGraphContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px'
};

const knowledgeCategoryStyle = {
  background: '#f8fafd',
  borderRadius: '16px',
  padding: '16px'
};

const knowledgeCategoryTitle = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#2c7da0',
  marginBottom: '12px',
  paddingBottom: '8px',
  borderBottom: '1px solid #e0e8f0'
};

const knowledgeChildrenContainer = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px'
};

const knowledgeNodeStyle = {
  background: 'white',
  padding: '8px 16px',
  borderRadius: '20px',
  fontSize: '13px',
  color: '#333',
  border: '1px solid #dce3ec',
  cursor: 'pointer',
  transition: 'all 0.2s'
};

const knowledgeGraphFooter = {
  marginTop: '20px',
  paddingTop: '12px',
  borderTop: '1px solid #eef2ff',
  fontSize: '12px',
  color: '#888',
  textAlign: 'center'
};

export default KnowledgeGraphModal;