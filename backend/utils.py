import random
import string
from datetime import datetime
import os

def load_env_file():
    """Auto-load environment variables from .env file."""
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    k = k.strip()
                    v = v.strip().strip('"').strip("'")
                    if k and not os.getenv(k):
                        os.environ[k] = v

load_env_file()

def generate_tracking_id() -> str:
    """Generate a unique tracking ID in the format GR-YYYY-XXX or NS-YYYY-XXXXX."""
    year = datetime.now().year
    random_digits = "".join(random.choices(string.digits, k=5))
    return f"NS-{year}-{random_digits}"

def format_timestamp(dt: datetime = None) -> str:
    if dt is None:
        dt = datetime.now()
    return dt.strftime("%b %d, %Y • %I:%M %p")
