from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class Class(Base):
    __tablename__ = "classes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    class_code = Column(String, unique=True, index=True, nullable=False)
    subject = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    teacher = relationship("User", back_populates="classes")
    roster = relationship("ClassRoster", back_populates="class_", cascade="all, delete-orphan")


class ClassRoster(Base):
    __tablename__ = "class_roster"

    id = Column(Integer, primary_key=True, index=True)
    class_id = Column(Integer, ForeignKey("classes.id", ondelete="CASCADE"), nullable=False)
    student_name = Column(String, nullable=False)
    student_number = Column(String, nullable=False)
    is_verified = Column(Integer, default=0)  # 0:未验证, 1:已验证
    created_at = Column(DateTime, default=datetime.utcnow)

    class_ = relationship("Class", back_populates="roster")