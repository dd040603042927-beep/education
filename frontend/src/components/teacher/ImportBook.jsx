import { useRef, useState } from 'react';
import { importBookStyles } from '../../styles/teacherStyles';
import KnowledgeGraph from './KnowledgeGraph';

function ImportBook() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [recentGraphs, setRecentGraphs] = useState([]);
  const [generatedGraphs, setGeneratedGraphs] = useState([]); // 用于 Grid 显示的图谱
  const [selectedGraph, setSelectedGraph] = useState(null); // 当前选中的图谱
  const [showGraphModal, setShowGraphModal] = useState(false); // 控制图谱模态框显示
  const fileInputRef = useRef(null);

  // 点击"上传图谱"按钮触发文件选择
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  // 文件选择后的处理
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile({
        name: file.name,
        file: file
      });
      alert(`已选择文件：${file.name}\n点击"生成图谱"按钮开始生成`);
    }
  };

  // 生成图谱按钮点击
  const handleGenerateGraph = () => {
    if (!uploadedFile) {
      alert('请先上传书本文件！');
      return;
    }

    alert(`正在生成知识图谱：${uploadedFile.name}\n实际项目中将调用后端API`);

    // 模拟生成后添加到列表（实际项目中从后端获取）
    const newGraph = {
      id: Date.now(),
      name: `${uploadedFile.name.replace(/\.[^/.]+$/, "")}知识图谱`,
      fileName: uploadedFile.name,
      nodes: Math.floor(Math.random() * 50) + 20,
      edges: Math.floor(Math.random() * 80) + 30,
      createdAt: new Date().toLocaleString('zh-CN'),
      // 模拟图谱数据（实际项目中从后端获取）
      data: {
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
      }
    };

    setGeneratedGraphs([newGraph, ...generatedGraphs]);
    setRecentGraphs([newGraph, ...recentGraphs]);
    setUploadedFile(null); // 清空已上传文件
  };

  // 双击图谱卡片，放大查看
  const handleGraphDoubleClick = (graph) => {
    setSelectedGraph(graph);
    setShowGraphModal(true);
  };

  // 关闭图谱模态框
  const handleCloseGraphModal = () => {
    setShowGraphModal(false);
    setSelectedGraph(null);
  };

  return (
    <div style={importBookStyles.container}>
      <div style={importBookStyles.header}>
        <h3>📘 导入书本生成知识图谱</h3>
      </div>

      <div style={importBookStyles.uploadSection}>
        {/* 隐藏的文件输入框 */}
        <input
          type="file"
          ref={fileInputRef}
          accept=".pdf,.txt,.epub"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* 两个按钮 */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <button
            style={importBookStyles.uploadBtn}
            onClick={handleUploadClick}
          >
            📤 上传书本
          </button>

          <button
            style={{
              ...importBookStyles.uploadBtn,
              backgroundColor: uploadedFile ? '#28a745' : '#6c757d',
              cursor: uploadedFile ? 'pointer' : 'not-allowed'
            }}
            onClick={handleGenerateGraph}
            disabled={!uploadedFile}
          >
            🚀 生成图谱
          </button>
        </div>

        {/* 显示已上传文件信息 */}
        {uploadedFile && (
          <div style={{
            padding: '8px',
            backgroundColor: '#e7f3ff',
            borderRadius: '4px',
            marginBottom: '10px',
            color: '#0066cc'
          }}>
            ✓ 已选择: {uploadedFile.name}
          </div>
        )}

        <div style={importBookStyles.supportFormats}>
          支持格式: PDF, TXT, EPUB
        </div>
      </div>

      {/* 生成的图谱 Grid 显示 */}
      {generatedGraphs.length > 0 && (
        <div style={importBookStyles.graphGrid}>
          {generatedGraphs.map((graph) => (
            <div
              key={graph.id}
              style={importBookStyles.graphCard}
              onDoubleClick={() => handleGraphDoubleClick(graph)}
              title="双击放大查看"
            >
              <div style={importBookStyles.graphCardHeader}>
                <span style={importBookStyles.graphIcon}>📚</span>
                <h4 style={importBookStyles.graphCardTitle}>{graph.name}</h4>
              </div>
              <div style={importBookStyles.graphCardStats}>
                <div style={importBookStyles.statItem}>
                  <span style={importBookStyles.statLabel}>节点:</span>
                  <span style={importBookStyles.statValue}>{graph.nodes}</span>
                </div>
                <div style={importBookStyles.statItem}>
                  <span style={importBookStyles.statLabel}>关系:</span>
                  <span style={importBookStyles.statValue}>{graph.edges}</span>
                </div>
              </div>
              <div style={importBookStyles.graphCardFooter}>
                <span style={importBookStyles.hintText}>💡 双击放大查看</span>
                <span style={importBookStyles.timeText}>{graph.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 最近生成的知识图谱列表（限制高度为4行） */}
      {recentGraphs.length > 0 && (
        <div style={importBookStyles.recentSection}>
          <strong>最近生成的知识图谱：</strong>
          <ul style={importBookStyles.recentGraphList}>
            {recentGraphs.map((graph, idx) => (
              <li
                key={idx}
                style={importBookStyles.recentGraphItem}
                onDoubleClick={() => handleGraphDoubleClick(graph)}
              >
                {graph.name} (节点{graph.nodes}个)
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 知识图谱放大查看模态框 */}
      <KnowledgeGraph
        show={showGraphModal}
        onClose={handleCloseGraphModal}
        graphData={selectedGraph}
      />
    </div>
  );
}

export default ImportBook;