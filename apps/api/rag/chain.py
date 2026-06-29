from rag.retriever import (
    get_retriever
)

from app.core.groq_client import (
    client
)


def ask_rag(question):

    retriever = get_retriever()

    docs = retriever.invoke(
        question
    )

    context = "\n".join(
        [d.page_content for d in docs]
    )

    prompt = f"""
Answer the question using only the
context below.

Context:
{context}

Question:
{question}
"""

    response = (
        client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )
    )

    return {
        "answer":
        response.choices[0]
        .message.content,
        "sources": len(docs)
    }