import { guideStyles } from '../../styles/teacherStyles';

function TeachingGuide({ knowledgePoint, setKnowledgePoint, guideResult, generateGuide }) {
  return (
    <div style={guideStyles.container}>
      <div style={guideStyles.header}>
        <span>✨ 教学指导 · 输入知识点生成讲解策略</span>
      </div>

      <div style={guideStyles.inputGroup}>
        <input
          type="text"
          value={knowledgePoint}
          onChange={(e) => setKnowledgePoint(e.target.value)}
          placeholder="例如：欧姆定律 / 二次函数 / 牛顿第一定律"
          style={guideStyles.input}
        />
        <button onClick={generateGuide} style={guideStyles.button}>生成讲解方案</button>
      </div>

      <div style={guideStyles.result}>{guideResult}</div>
    </div>
  );
}

export default TeachingGuide;