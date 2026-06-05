from langchain_community.vectorstores import (
    Chroma
)

from rag.embeddings import (
    embeddings
)


def get_retriever():
    db = Chroma(
        persist_directory="vector_db",
        embedding_function=embeddings
    )

    return db.as_retriever(
        search_kwargs={"k": 5}
    )