import { importBookStyles } from '../../styles/teacherStyles';

function ImportBook() {
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      alert(`已选择文件：${file.name}\n实际项目中将上传并生成知识图谱`);
    }
  };

  const recentGraphs = [
    { name: '力学知识图谱', nodes: 45 },
    { name: '电磁学知识图谱', nodes: 38 }
  ];

  return (
    <div style={importBookStyles.container}>
      <div style={importBookStyles.header}>
        <h3>📘 导入书本生成知识图谱</h3>
      </div>

      <div style={importBookStyles.uploadSection}>
        <input
          type="file"
          accept=".pdf,.txt,.epub"
          onChange={handleFileUpload}
          style={importBookStyles.fileInput}
        />
        <button style={importBookStyles.uploadBtn}>上传并生成图谱</button>
        <div style={importBookStyles.supportFormats}>
          支持格式: PDF, TXT, EPUB
        </div>
      </div>

      <div style={importBookStyles.recentSection}>
        <strong>最近生成的知识图谱：</strong>
        <ul style={importBookStyles.graphList}>
          {recentGraphs.map((graph, idx) => (
            <li key={idx}>
              {graph.name} (节点{graph.nodes}个)
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ImportBook;