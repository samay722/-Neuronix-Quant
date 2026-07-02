from rag.loader import (
    load_pdf
)

from rag.vector_store import (
    create_vector_store
)

docs = load_pdf(
    "documents/AAPL_10K.pdf"
)

db = create_vector_store(
    docs
)

print("Documents indexed.")