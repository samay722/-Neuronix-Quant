import os
import random
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

class MultiKeyGroqClient:
    """
    A proxy client that randomly rotates between multiple Groq API keys
    to bypass strict rate limits (TPM/RPM).
    """
    def __init__(self):
        # Support up to 5 keys in the environment
        keys = [
            os.getenv("GROQ_API_KEY"),
            os.getenv("GROQ_API_KEY_2"),
            os.getenv("GROQ_API_KEY_3"),
            os.getenv("GROQ_API_KEY_4"),
            os.getenv("GROQ_API_KEY_5"),
        ]
        
        # Filter out empty/None keys
        valid_keys = [k for k in keys if k and k.strip()]
        
        # Initialize a Groq client for each valid key
        if valid_keys:
            self.clients = [Groq(api_key=k) for k in valid_keys]
        else:
            # Fallback to default if no keys configured (will use env var directly if any)
            self.clients = [Groq()]

    def __getattr__(self, name):
        # Pick a random client on every top-level attribute access (like .chat)
        # This naturally spreads the load across all available keys for every request
        selected_client = random.choice(self.clients)
        return getattr(selected_client, name)

# Export a single 'client' instance that acts like a normal Groq client
client = MultiKeyGroqClient()