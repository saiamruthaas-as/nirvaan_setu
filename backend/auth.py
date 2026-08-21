from typing import Dict, Any

def verify_token(token: str) -> Dict[str, Any]:
    """Mock token validator for citizen/officer authentication."""
    if token == "officer-secret-token" or "officer" in token:
        return {"user_id": "usr-officer-1", "name": "Shri Rajesh Kumar", "role": "NODAL_OFFICER"}
    return {"user_id": "usr-citizen-1", "name": "Aarav Sharma", "role": "CITIZEN"}
