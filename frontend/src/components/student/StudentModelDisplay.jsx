
function StudentModelDisplay() {
  return (
    <div style={chatContainerStyle}>
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <h3>🧠 智能模型详情</h3>
        <p style={{ marginTop: '16px' }}>
          模型架构: 混合专家(MoE) + RAG检索增强<br />
          知识库: 物理/数学/计算机全学科<br />
          上下文长度: 128K tokens
        </p>
        <div style={{
          background: '#eef2fa',
          borderRadius: '20px',
          padding: '20px',
          marginTop: '20px'
        }}>
          ⚡ 当前版本：EduAgent-3.0<br />
          🌟 特性：自适应学习路径，知识图谱推理
        </div>
      </div>
    </div>
  );
}

const chatContainerStyle = {
  background: '#ffffff',
  borderRadius: '28px',
  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.02)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  flex: 1,
  minHeight: 0
};

export default StudentModelDisplay;