import { historyChatStyles } from '../../styles/teacherStyles';

function HistoryChat({ classList, studentRequests }) {
  const hasHistory = studentRequests.length > 0 || classList.length > 0;

  const mockHistory = [
    { title: '与李明同学讨论 "浮力"', date: '2025-04-10', icon: '🎓' },
    { title: '班级集体答疑 "电路分析"', date: '2025-04-09', icon: '📖' },
    { title: '针对 "牛顿定律" 的指导记录', date: '2025-04-08', icon: '📌' }
  ];

  return (
    <div style={historyChatStyles.container}>
      <div style={historyChatStyles.header}>
        <h3>📋 历史对话记录</h3>
      </div>

      {!hasHistory ? (
        <p style={historyChatStyles.emptyText}>暂无历史对话记录</p>
      ) : (
        <div style={historyChatStyles.list}>
          {mockHistory.map((item, idx) => (
            <div key={idx} style={historyChatStyles.item}>
              {item.icon} {item.title} ({item.date})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HistoryChat;