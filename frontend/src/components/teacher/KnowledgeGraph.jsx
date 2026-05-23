import { knowledgeGraphStyles } from '../../styles/teacherStyles';

function KnowledgeGraph({ show, onClose }) {
  if (!show) return null;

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

  return (
    <div style={knowledgeGraphStyles.overlay}>
      <div style={knowledgeGraphStyles.modal}>
        <div style={knowledgeGraphStyles.header}>
          <h3>🗺️ 物理学科知识图谱</h3>
          <button style={knowledgeGraphStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={knowledgeGraphStyles.container}>
          {knowledgeData.physics.nodes.map((category, idx) => (
            <div key={idx} style={knowledgeGraphStyles.category}>
              <div style={knowledgeGraphStyles.categoryTitle}>📌 {category.name}</div>
              <div style={knowledgeGraphStyles.children}>
                {category.children.map((child, childIdx) => (
                  <div key={childIdx} style={knowledgeGraphStyles.node}>{child}</div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={knowledgeGraphStyles.footer}>
          <p>💡 知识图谱基于学科核心概念构建，点击节点可查看更多教学资源</p>
        </div>
      </div>
    </div>
  );
}

export default KnowledgeGraph;