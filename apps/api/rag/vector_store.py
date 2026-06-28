from langchain_community.vectorstores import (
    Chroma
)

from rag.embeddings import (
    embeddings
)


def create_vector_store(
        docs
):
    db = Chroma.from_documents(
        docs,
        embeddings,
        persist_directory="vector_db"
    )

    db.persist()

    return db