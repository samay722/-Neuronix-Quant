from fastapi import APIRouter
from pydantic import BaseModel

from rag.chain import (
    ask_rag
)

router = APIRouter(
    prefix="/rag",
    tags=["RAG"]
)


class Question(BaseModel):
    question: str


@router.post("/")
def ask(
        request: Question
):
    return ask_rag(
        request.question
    )