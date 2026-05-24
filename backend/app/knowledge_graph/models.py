# models.py
from pydantic import BaseModel
from typing import List, Dict, Any

class KnowledgeNode(BaseModel):
    id: str
    name: str
    category: str
    description: str

class KnowledgeEdge(BaseModel):
    source: str
    target: str
    relationship: str

class GraphResponse(BaseModel):
    nodes: List[KnowledgeNode]
    edges: List[KnowledgeEdge]
    book_id: str
    status: str