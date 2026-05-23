import { classManageStyles } from '../../styles/teacherStyles';

function ClassManage({
  classList, studentsByClass, studentRequests, loading,
  setShowCreateClassModal, handleDeleteClass, handleDoubleClickClass, handleApproveStudent
}) {
  return (
    <div style={classManageStyles.container}>
      <h3>🏫 班级管理</h3>

      <div style={classManageStyles.classList}>
        <div style={classManageStyles.header}>
          <h4>我的班级</h4>
          <button style={classManageStyles.createBtn} onClick={() => setShowCreateClassModal(true)}>+ 创建班级</button>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '40px' }}>加载中...</p>
        ) : classList.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '40px' }}>暂无班级，点击 "创建班级" 开始</p>
        ) : (
          classList.map(cls => (
            <div
              key={cls.id}
              style={classManageStyles.classItem}
              onDoubleClick={() => handleDoubleClickClass(cls)}
            >
              <div>
                <strong>{cls.name}</strong>
                <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>{cls.subject}</span>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>班级码: {cls.class_code}</div>
                <div style={{ fontSize: '11px', color: '#999' }}>双击查看/管理学生</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '12px', color: '#2c7da0' }}>学生人数: {studentsByClass[cls.id]?.length || 0}</span>
                <button
                  style={classManageStyles.deleteBtn}
                  onClick={(e) => { e.stopPropagation(); handleDeleteClass(cls.id); }}
                >删除</button>
              </div>
            </div>
          ))
        )}
      </div>

      <div style={classManageStyles.requests}>
        <h4> 学生加入申请</h4>
        {studentRequests.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>暂无待处理的加入申请</p>
        ) : (
          studentRequests.filter(req => req.status === 'pending').map(req => (
            <div key={req.id} style={classManageStyles.requestItem}>
              <div>
                <strong>{req.name}</strong>
                <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>学号: {req.student_id}</span>
                <span style={{ marginLeft: '10px', fontSize: '12px', color: '#2c7da0' }}>申请班级: {req.class}</span>
              </div>
              <button style={classManageStyles.approveBtn} onClick={() => handleApproveStudent(req.id)}>批准加入</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ClassManage;