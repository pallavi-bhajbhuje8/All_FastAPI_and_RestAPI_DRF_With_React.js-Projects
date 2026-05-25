from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class GoalBase(BaseModel):
    name: str
    target_amount: float
    deadline: Optional[datetime] = None
    
class GoalCreate(GoalBase):
    pass

class GoalUpdate(BaseModel):
    name: Optional[str] = None
    target_amount: Optional[float] = None
    current_amount: Optional[float] = None
    deadline: Optional[datetime] = None

class Goal(GoalBase):
    id: int
    user_id: int
    current_amount: float
    created_at: datetime
    
    class Config:
        from_attributes = True