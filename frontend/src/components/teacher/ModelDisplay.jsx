import { modelDisplayStyles } from '../../styles/teacherStyles';

function ModelDisplay() {
  return (
    <div style={modelDisplayStyles.container}>
      <div style={modelDisplayStyles.content}>
        <h3>🤖 教学大模型核心</h3>
        <p>RAG+知识图谱双驱动，支持课程设计建议，错题归因分析</p>

        <pre style={modelDisplayStyles.infoBox}>
          版本: 智教引擎v2.4  参数量: 70B
        </pre>

        <div style={modelDisplayStyles.capabilities}>
          <strong>📊 教学分析能力：</strong><br />
          - 个性化教案生成<br />
          - 学生学情分析<br />
          - 智能题库推荐<br />
          - 课堂互动设计
        </div>
      </div>
    </div>
  );
}

export default ModelDisplay;